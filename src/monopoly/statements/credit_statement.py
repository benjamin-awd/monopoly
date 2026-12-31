import logging
import re
from functools import cached_property
from typing import NamedTuple

from monopoly.constants import Direction, EntryType, TransactionKind
from monopoly.statements.payment_summary import PaymentSummary, PaymentSummaryExtractor
from monopoly.statements.points_summary import PointsSummary, PointsSummaryExtractor
from monopoly.statements.safety import sums_reconcile
from monopoly.statements.transaction import Transaction

from .base import BaseStatement, SafetyCheckError

logger = logging.getLogger(__name__)


class PrevBalanceMatch(NamedTuple):
    """A previous-balance line, with its position so it takes the account of its own section."""

    page_num: int
    line_num: int
    match: re.Match


class CreditStatement(BaseStatement):
    """A credit statement."""

    statement_type = EntryType.CREDIT
    minus_direction = Direction.CREDIT

    @cached_property
    def payment_summary(self) -> PaymentSummary:
        """Extract the statement's payment due date, total amount due, and minimum payment."""
        return PaymentSummaryExtractor(self.pages, self.config).extract()

    @cached_property
    def points_summary(self) -> list[PointsSummary]:
        """Extract the rewards points earned, used and left, one for each balance the bank prints."""
        return PointsSummaryExtractor(self.pages, self.config).extract()

    def get_transactions(self) -> list[Transaction]:
        transactions = super().get_transactions()
        return self.get_previous_balances(transactions) + transactions

    def get_previous_balances(self, transactions: list[Transaction]) -> list[Transaction]:
        """Return the previous-balance rows, last one first, dated like the first transaction."""
        # a statement with no activity stays empty: the balance alone is nothing to extract
        if not transactions:
            return []
        date = transactions[0].date
        return [self._build_previous_balance(balance, date) for balance in reversed(self.get_prev_month_balances())]

    def _build_previous_balance(self, balance: PrevBalanceMatch, date: str) -> Transaction:
        groups = balance.match.groupdict()
        # auto_direction keeps its default: TDCT/CIBC turn it off for activity rows, not for this balance
        return Transaction(
            transaction_date=date,
            description=groups["description"],
            amount=groups["amount"],
            balance=groups.get("balance"),
            direction=self.parse_marker(groups.get("direction")),
            currency=self.config.currency,
            account=self.account_resolver.at(balance.page_num, balance.line_num),
            kind=TransactionKind.PREVIOUS_BALANCE,
        )

    def get_prev_month_balances(self) -> list[PrevBalanceMatch]:
        """
        Return the previous month's statement balances, if they exist in the statement.

        The row has no date of its own; `get_previous_balances` gives it the
        date of the first transaction.
        """
        prev_balances: list[PrevBalanceMatch] = []

        if pattern := self.config.prev_balance_pattern:
            for page_num, page in enumerate(self.pages):
                for line_num, line in enumerate(page.lines):
                    if match := pattern.search(line):
                        prev_balances.append(PrevBalanceMatch(page_num, line_num, match))

        return prev_balances

    def perform_safety_check(self) -> bool:
        """
        Check that the total sum of all transactions is present somewhere within the document.

        Text is re-extracted from the page, as some bank-specific bounding-box
        configurations (e.g. HSBC) may preclude the total from being extracted

        Returns `False` if the total does not exist in the document.
        """
        numbers = self.get_all_numbers_from_document()
        transactions = self.transactions

        total_amount = round(sum(t.amount for t in transactions), 2)
        total_amount_found = total_amount in numbers

        # if sum of debit and credit is the same as the total amount
        # then the statement is safe
        if abs(total_amount) in numbers or total_amount_found:
            return True

        # some banks print debits and credits as separate figures rather than
        # a single net total, so fall back to reconciling the two sums
        logger.debug("Falling back to debit-style reconciliation")
        if sums_reconcile(transactions, numbers | {0.0}):
            return True

        msg = f"Total amount {total_amount} cannot be found in credit statement"
        raise SafetyCheckError(msg)
