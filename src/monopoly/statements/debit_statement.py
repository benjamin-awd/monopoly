import logging

from monopoly.constants import Direction, EntryType
from monopoly.statements.safety import sums_reconcile

from .base import BaseStatement, SafetyCheckError

logger = logging.getLogger(__name__)


class DebitStatement(BaseStatement):
    """A debit statement."""

    statement_type = EntryType.DEBIT
    minus_direction = Direction.DEBIT
    default_direction = Direction.CREDIT
    withdrawal_columns = ("withdraw", "debit", "from your account", "paid out")
    deposit_columns = ("deposit", "credit", "to your account", "paid in")

    def perform_safety_check(self) -> bool:
        """Check that debit and credit transaction sums exist as a number within the statement."""
        # zero covers statements that are entirely debits or entirely credits
        numbers = self.get_all_numbers_from_document() | {0.0}

        if not sums_reconcile(self.transactions, numbers):
            raise SafetyCheckError(self.failed_safety_message)

        return True
