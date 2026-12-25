import logging
import re
from abc import ABC, abstractmethod
from collections.abc import Iterator
from dataclasses import dataclass
from datetime import datetime
from functools import cached_property
from pathlib import Path
from typing import ClassVar

from monopoly.config import MultilineConfig, StatementConfig
from monopoly.constants import Columns, Direction, SharedPatterns
from monopoly.pdf import PdfPage
from monopoly.statements.account_details import AccountDetails, AccountDetailsExtractor
from monopoly.statements.account_resolver import AccountResolver
from monopoly.statements.column_layout import ColumnLayout
from monopoly.statements.currency_resolver import CurrencyResolver
from monopoly.statements.date_resolver import DateResolver
from monopoly.statements.number_extractor import NumberExtractor
from monopoly.statements.transaction import (
    RawTransaction,
    Transaction,
)

logger = logging.getLogger(__name__)

MIN_BREAK_GAP = 20  # Minimum gap between words and numbers to trigger break


# The last figure on a line, with an optional sign and currency prefix: "- $1,234.56", "- S$0.12", "RM5.00", "100.00".
TRAILING_AMOUNT = re.compile(r"(?:[+-]\s*)?[^\d\s]{0,3}\d{1,3}(?:,\d{3})*\.\d{2}\s*$")


def merge_wrapped_amounts(lines: list[str], pattern: re.Pattern[str]) -> list[str]:
    """
    Move an amount that wrapped onto the next line back into its row's column.

        Mar 20   Withdrawal from EXAMPLE TAX AUTHORITY ESTIMATED TAX   Debit               $1,008.15
                 PAYMENT                                                      - $100.00

    The merge is kept only if the row then matches `pattern`. The wrapped words stay for `multiline_descriptions`.
    """
    out = list(lines)
    for i in range(len(out) - 1):
        line, below = out[i], out[i + 1]
        if pattern.search(line) or pattern.search(below):
            continue
        if not (found := TRAILING_AMOUNT.search(below)):
            continue
        start, end = found.span()
        padded = line.ljust(end)
        merged = padded[:start] + found.group() + padded[end:]
        if not padded[start:end].strip() and pattern.search(merged):
            out[i], out[i + 1] = merged, below[:start]
    return out


def merge_straddled_descriptions(lines: list[str], pattern: re.Pattern[str]) -> list[str]:
    """
    Pull a description that wraps around its own row back onto that row.

                          TAX ON EXAMPLE FEE (Ref#
        12/05/2026 | 00:00                                         5.19
                          AB0000000001)

    Only rows that match `pattern` with an empty description are touched. A neighbouring line is taken when it is
    not itself a row and is indented past the row's first column. The line count is unchanged.
    """
    out = list(lines)
    for i, line in enumerate(out):
        match = pattern.search(line)
        if not match or match.group(Columns.DESCRIPTION).strip():
            continue
        taken = [
            j
            for j in (i - 1, i + 1)
            if 0 <= j < len(out)
            and out[j].strip()
            and not pattern.search(out[j])
            and len(out[j]) - len(out[j].lstrip()) > match.start()
        ]
        pos = match.start(Columns.DESCRIPTION)
        merged = f"{line[:pos]}{' '.join(out[j].strip() for j in taken)} {line[pos:]}"
        if taken and pattern.search(merged):
            out[i] = merged
            for j in taken:
                out[j] = ""
    return out


@dataclass
class MatchContext:
    line: str
    lines: list[str]
    idx: int
    description: str
    multiline_config: MultilineConfig | None = None


class DescriptionBuilder:
    """
    Handles extraction and building of multiline descriptions.

    Regex patterns are pre-compiled as class attributes to avoid re-compilation loop overhead.
    """

    WORDS_PATTERN: ClassVar[re.Pattern] = re.compile(r"\s[A-Za-z]+")
    NUMBERS_PATTERN: ClassVar[re.Pattern] = re.compile(SharedPatterns.AMOUNT)

    def __init__(self, ctx: MatchContext, pattern: re.Pattern, cfg: MultilineConfig):
        self.pattern = pattern
        self.ctx = ctx
        self.cfg = cfg
        self.description = ctx.description
        self.desc_pos = ctx.line.find(ctx.description)

    def build(self) -> str:
        """Build the final description string by iterating forward through lines."""
        # Handle previous line
        if self.cfg.include_prev_margin and self.ctx.idx > 0:
            self._include_previous_line()

        # Handle subsequent lines
        for next_line in self.ctx.lines[self.ctx.idx + 1 :]:
            if self._should_break(next_line):
                break
            self.description += f" {next_line.strip()}"

        return self.description

    def _should_break(self, line: str) -> bool:
        """Determine if processing should stop at the current line."""
        if not line.strip() or self.pattern.search(line):
            return True

        next_pos = self._get_start_pos(line)
        if next_pos != -1 and not self._is_within_margin(self.desc_pos, next_pos, self.cfg.description_margin):
            return True

        words_match = self.WORDS_PATTERN.search(line)
        nums_match = self.NUMBERS_PATTERN.search(line)

        # Heuristic: Exclude footer lines containing detached numbers/words
        if words_match and nums_match:
            words_end = words_match.end()
            nums_start = nums_match.start()
            if nums_start > words_end and (nums_start - words_end) > MIN_BREAK_GAP:
                return True

        return False

    def _include_previous_line(self) -> None:
        """Attempt to prepend the previous line."""
        prev_line = self.ctx.lines[self.ctx.idx - 1].strip()
        if not prev_line or self.pattern.search(prev_line):
            return

        prev_pos = self._get_start_pos(prev_line)
        if self._is_within_margin(self.desc_pos, prev_pos, self.cfg.include_prev_margin):
            self.description = f"{prev_line} {self.description}"

    @staticmethod
    def _get_start_pos(line: str) -> int:
        stripped = line.strip()
        return line.find(stripped.split(" ")[0]) if stripped else -1

    @staticmethod
    def _is_within_margin(pos1: int, pos2: int, margin: int | None) -> bool:
        if not margin:
            margin = 0
        return abs(pos1 - pos2) <= margin


class BaseStatement(ABC):
    """
    Abstract base for a bank statement.

    Contains PDF pages (their raw text representation in a list), and specific bank config.
    """

    statement_type = "base"
    # How a bare "-" marker reads for this statement type. Debit statements
    # print it on withdrawals, credit statements on refunds.
    minus_direction: ClassVar[Direction] = Direction.DEBIT
    # Column headings used to find the direction when no marker is printed.
    withdrawal_columns: ClassVar[tuple[str, ...]] = ("paid out",)
    deposit_columns: ClassVar[tuple[str, ...]] = ("paid in",)
    columns: ClassVar[list[str]] = [
        Columns.DATE,
        Columns.DESCRIPTION,
        Columns.AMOUNT,
        Columns.BALANCE,
    ]

    def __init__(
        self,
        pages: list[PdfPage],
        bank_name: str,
        config: StatementConfig,
        header: str,
        file_path: Path | None = None,
    ):
        self.config = config
        self.bank_name = bank_name
        self.pages = pages
        self.header = header
        self.file_path = file_path
        # carried across lines when multiline_transaction_date is enabled
        self.previous_transaction_date: str | None = None

    @property
    def pattern(self) -> re.Pattern[str]:
        return self.config.transaction_pattern

    def _iter_matches(self) -> Iterator[tuple[RawTransaction, MatchContext]]:
        """Yield one raw transaction and its line context per in-bounds match."""
        for page_num, page in enumerate(self.pages):
            lines = page.lines
            if self.config.multiline_config.multiline_amount:
                lines = merge_wrapped_amounts(lines, self.pattern)
            if self.config.multiline_config.straddled_descriptions:
                lines = merge_straddled_descriptions(lines, self.pattern)
            for line_num, line in enumerate(lines):
                raw_match = self.pattern.search(line)
                if not raw_match or self._check_bound(raw_match):
                    continue

                groupdict = raw_match.groupdict()
                raw_transaction = RawTransaction(
                    match=raw_match,
                    page_number=page_num,
                    description=groupdict[Columns.DESCRIPTION],
                    amount=groupdict[Columns.AMOUNT],
                    transaction_date=groupdict.get("transaction_date"),
                    posting_date=groupdict.get("posting_date"),
                    direction=groupdict.get(Columns.DIRECTION),
                    balance=groupdict.get(Columns.BALANCE),
                )
                context = MatchContext(
                    line=line,
                    lines=lines,
                    idx=line_num,
                    description=raw_transaction.description,
                    multiline_config=self.config.multiline_config,
                )
                yield raw_transaction, context

    def _build_transaction(self, raw_transaction: RawTransaction, context: MatchContext) -> Transaction:
        """Run the pre/post-processing hooks and construct the Transaction."""
        account = self.account_resolver.at(raw_transaction.page_number, context.idx)
        currency = self.currency_resolver.at(raw_transaction.page_number, context.idx)
        processed = self.process_match(self.pre_process_match(raw_transaction), context)
        return Transaction(
            **processed.as_dict(),
            currency=currency,
            account=account,
            auto_direction=self.config.transaction_auto_direction,
        )

    def get_transactions(self) -> list[Transaction]:
        transactions = [self._build_transaction(raw, ctx) for raw, ctx in self._iter_matches()]
        return self.post_process_transactions(transactions)

    def _check_bound(self, match: re.Match):
        if (bound := self.config.transaction_bound) and match.span(Columns.AMOUNT)[0] >= bound:
            logger.debug("Transaction exists beyond boundary, ignoring")
            return True
        return False

    def pre_process_match(self, raw_transaction: RawTransaction) -> RawTransaction:
        if self.config.multiline_config.multiline_transaction_date:
            if raw_transaction.transaction_date:
                self.previous_transaction_date = raw_transaction.transaction_date
            else:
                raw_transaction.transaction_date = self.previous_transaction_date

        raw_transaction.direction = Direction.parse(raw_transaction.direction, minus=self.minus_direction)

        # No explicit marker: infer from which amount column the value sits under.
        # Previous-balance rows have no match.
        if (
            raw_transaction.direction is None
            and raw_transaction.match is not None
            and (layout := self.column_layouts[raw_transaction.page_number])
        ):
            # amounts are right-aligned, so the final character is what locates the column
            raw_transaction.direction = layout.classify(raw_transaction.match.end(Columns.AMOUNT) - 1)
        return raw_transaction

    @cached_property
    def column_layouts(self) -> list[ColumnLayout | None]:
        """
        The withdrawal/deposit geometry of each page, indexed by page number.

        Computed once per statement. A page is `None` when either column is
        missing from it, which is the same thing as having no usable geometry —
        the two positions are only meaningful together.
        """
        layouts: list[ColumnLayout | None] = []
        for page_number in range(len(self.pages)):
            withdrawal = self.get_withdrawal_pos(page_number)
            deposit = self.get_deposit_pos(page_number)
            layouts.append(None if withdrawal is None or deposit is None else ColumnLayout(withdrawal, deposit))
        return layouts

    def get_withdrawal_pos(self, page_number: int) -> int | None:
        return self._first_column_pos(self.withdrawal_columns, page_number)

    def get_deposit_pos(self, page_number: int) -> int | None:
        return self._first_column_pos(self.deposit_columns, page_number)

    def _first_column_pos(self, common_names: tuple[str, ...], page_number: int) -> int | None:
        """Return the position of the first of `common_names` found in the header."""
        for name in common_names:
            if (pos := self.get_column_pos(name, page_number=page_number)) is not None:
                return pos
        logger.debug("%s column not found in header on page %s", common_names, page_number)
        return None

    def get_column_pos(self, column_type: str, page_number: int) -> int | None:
        pattern = re.compile(rf"{column_type}[\w()$]*", re.IGNORECASE)
        if match := pattern.search(self.header):
            return self.get_header_pos(match.group(), page_number)
        return None

    def get_header_pos(self, column_name: str, page_number: int) -> int | None:
        """
        Return position of the 'WITHDRAWAL' or 'DEPOSIT' header for a particular page.

        An assumption is made here that numbers are right aligned, meaning
        that if an amount matches with the end of the withdrawal string position,
        the item is in fact a withdrawal

        e.g.
        ```
        DATE         DESCRIPTION          WITHDRAWAL         DEPOSIT
        15 OCT       bill payment             322.07
        16 OCT       item                                     123.12
        ```
        """
        header_pattern = self.config.header_pattern
        lines = self.pages[page_number].lines
        for line in lines:
            if match := header_pattern.search(line):
                header = match.string.lower()
                header_start_pos = header.find(column_name.lower())
                if header_start_pos == -1:
                    continue
                return header_start_pos + len(column_name)

        logger.debug("Column header %s cannot be found on page %s", column_name, page_number)
        return None

    def post_process_transactions(self, transactions: list[Transaction]) -> list[Transaction]:
        return transactions

    def process_match(self, match: RawTransaction, context: MatchContext) -> RawTransaction:
        if not (config := context.multiline_config):
            return match

        # Early exit if end of page
        if context.idx >= len(context.lines) - 1:
            return match

        if config.multiline_direction:
            # without a marker on the next line, keep the direction already found
            match.direction = self.get_multiline_direction(context) or match.direction

        if config.multiline_descriptions:
            match.description = DescriptionBuilder(context, self.pattern, config).build()

        return match

    def get_multiline_direction(self, ctx: MatchContext):
        """
        Pull direction from the next line, if it can be found on the next line.

        e.g.
        Date                           Description                            Amount
        ----------------------------------------------------------------------------
        24.02.25                       PAYMENT RECEIVED - THANK YOU            79.99
                                                                                  CR

        In this case, the direction will resolve to Direction.CREDIT.

        The next line must consist *only* of a marker; anything else is a
        continuation of the statement body and leaves the direction unset.
        """
        next_line = ctx.lines[ctx.idx + 1].strip()
        if match := re.fullmatch(SharedPatterns.DIRECTION, next_line):
            return Direction.parse(match.group("direction"), minus=self.minus_direction)
        return None

    @property
    def failed_safety_message(self) -> str:
        return "Safety check failed - transactions may be inaccurate"

    @cached_property
    def transactions(self) -> list[Transaction]:
        return self.get_transactions()

    @cached_property
    def date_resolver(self) -> DateResolver:
        return DateResolver(self.pages, self.config, self.file_path)

    @cached_property
    def statement_date(self) -> datetime:
        return self.date_resolver.resolve()

    @cached_property
    def period_start(self) -> datetime | None:
        """The statement's period-start date, or None if not configured/found."""
        return self.date_resolver.resolve_period_start()

    @cached_property
    def account_resolver(self) -> AccountResolver:
        return AccountResolver(self.pages, self.config)

    @cached_property
    def accounts(self) -> list[AccountDetails]:
        """Each card or account on the statement, with its name and amount due where printed."""
        return AccountDetailsExtractor(self.pages, self.config, self.account_resolver).extract()

    @cached_property
    def currency_resolver(self) -> CurrencyResolver:
        return CurrencyResolver(self.pages, self.config)

    @abstractmethod
    def perform_safety_check(self) -> bool:
        """Validate that the extracted transactions reconcile against the statement."""

    def get_all_numbers_from_document(self) -> set[float]:
        """
        Iterate over each page in a statement, and retrieves all decimal numbers in each page.

        This is used by child classes with implementations of perform_safety_check().
        """
        extractor = NumberExtractor(self.pages)
        return extractor.get_all_numbers()


class SafetyCheckError(Exception):
    """Raised if safety check fails."""
