import logging
import re
from abc import ABC, abstractmethod
from datetime import datetime
from functools import cached_property
from pathlib import Path
from typing import Any, ClassVar

from monopoly.config import StatementConfig
from monopoly.constants import Columns, Direction, SharedPatterns
from monopoly.pdf import PdfPage
from monopoly.statements.account_details import AccountDetails, AccountDetailsExtractor
from monopoly.statements.account_resolver import AccountResolver
from monopoly.statements.column_layout import ColumnLayout
from monopoly.statements.currency_resolver import CurrencyResolver
from monopoly.statements.date_resolver import DateResolver
from monopoly.statements.description import read_description
from monopoly.statements.number_extractor import NumberExtractor
from monopoly.statements.row import Row, find_rows, read_dates
from monopoly.statements.transaction import Transaction

logger = logging.getLogger(__name__)


class BaseStatement(ABC):
    """
    Abstract base for a bank statement.

    Contains PDF pages (their raw text representation in a list), and specific bank config.
    """

    statement_type = "base"
    # How a bare "-" marker reads for this statement type. Debit statements
    # print it on withdrawals, credit statements on refunds.
    minus_direction: ClassVar[Direction] = Direction.DEBIT
    # The direction of a row with no marker and no column to place it by.
    default_direction: ClassVar[Direction | None] = None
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

    def get_transactions(self) -> list[Transaction]:
        rows = list(find_rows(self.pages, self.config))
        dates = read_dates(rows, self.config)
        transactions = [self._build_transaction(row, date) for row, date in zip(rows, dates, strict=True)]
        return self.get_previous_balances(transactions) + transactions

    def _build_transaction(self, row: Row, date: str | None) -> Transaction:
        # still text as printed: Transaction converts it to its own types
        printed: dict[str, Any] = {
            "transaction_date": date,
            "posting_date": row.get("posting_date"),
            "description": read_description(row, self.config),
            "amount": row.get(Columns.AMOUNT),
            "balance": row.get(Columns.BALANCE),
        }
        return Transaction(
            **printed,
            direction=self.read_direction(row),
            currency=self.currency_resolver.at(row.page_num, row.line_num),
            account=self.account_resolver.at(row.page_num, row.line_num),
            auto_direction=self.config.transaction_auto_direction,
        )

    def get_previous_balances(self, transactions: list[Transaction]) -> list[Transaction]:  # noqa: ARG002
        """Return the previous-balance rows to put before `transactions`. Only credit statements have them."""
        return []

    def read_direction(self, row: Row) -> Direction | None:
        """
        Return the direction from the first source that gives one.

        None leaves it to `Transaction`, which also reads an amount in parentheses as a credit.
        """
        return (
            self.next_line_direction(row)
            or self.parse_marker(row.get(Columns.DIRECTION))
            or self.column_direction(row)
            or self.default_direction
        )

    def parse_marker(self, marker: str | None) -> Direction | None:
        """Read a printed marker such as "CR" or "-", or return None if there isn't one."""
        return Direction.parse(marker, minus=self.minus_direction)

    def next_line_direction(self, row: Row) -> Direction | None:
        """
        Read the direction from the next line, if the bank prints it there.

        e.g.
        Date                           Description                            Amount
        ----------------------------------------------------------------------------
        24.02.25                       PAYMENT RECEIVED - THANK YOU            79.99
                                                                                  CR

        In this case, the direction will resolve to Direction.CREDIT.

        The next line must consist *only* of a marker; anything else is a
        continuation of the statement body.
        """
        if not self.config.multiline_config.multiline_direction or row.is_last_on_page:
            return None
        match = re.fullmatch(SharedPatterns.DIRECTION, row.lines[row.line_num + 1].strip())
        return self.parse_marker(match["direction"]) if match else None

    def column_direction(self, row: Row) -> Direction | None:
        """Infer the direction from which amount column the row's amount sits under."""
        if not (layout := self.column_layouts[row.page_num]):
            return None
        # amounts are right-aligned, so the final character is what locates the column
        return layout.classify(row.match.end(Columns.AMOUNT) - 1)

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
