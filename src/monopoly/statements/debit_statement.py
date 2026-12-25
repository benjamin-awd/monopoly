import logging

from monopoly.constants import Direction, EntryType
from monopoly.statements.safety import sums_reconcile
from monopoly.statements.transaction import RawTransaction

from .base import BaseStatement, SafetyCheckError

logger = logging.getLogger(__name__)


class DebitStatement(BaseStatement):
    """A debit statement."""

    statement_type = EntryType.DEBIT
    minus_direction = Direction.DEBIT
    withdrawal_columns = ("withdraw", "debit", "from your account", "paid out")
    deposit_columns = ("deposit", "credit", "to your account", "paid in")

    def pre_process_match(self, raw_transaction: RawTransaction) -> RawTransaction:
        """Pre-process transactions by adding a debit or credit direction identifier to the group dict."""
        raw_transaction = super().pre_process_match(raw_transaction)
        if raw_transaction.direction is None and raw_transaction.match is None:
            msg = "RawTransaction.match is required for direction detection"
            raise ValueError(msg)
        raw_transaction.direction = raw_transaction.direction or Direction.CREDIT  # default to credit
        return raw_transaction

    def perform_safety_check(self) -> bool:
        """Check that debit and credit transaction sums exist as a number within the statement."""
        # zero covers statements that are entirely debits or entirely credits
        numbers = self.get_all_numbers_from_document() | {0.0}

        if not sums_reconcile(self.transactions, numbers):
            raise SafetyCheckError(self.failed_safety_message)

        return True
