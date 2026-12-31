import logging
from typing import TYPE_CHECKING

from monopoly.constants import EntryType
from monopoly.statements import BaseStatement, CreditStatement, DebitStatement

if TYPE_CHECKING:
    from monopoly.pdf import PdfParser

logger = logging.getLogger(__name__)

STATEMENT_CLASSES: dict[EntryType, type[BaseStatement]] = {
    EntryType.DEBIT: DebitStatement,
    EntryType.CREDIT: CreditStatement,
}


def select_statement(parser: "PdfParser") -> BaseStatement:
    """Build a debit or credit statement from the bank's config for this document."""
    bank = parser.bank
    config = bank.select_config(parser)
    logger.debug("Statement type detected: %s", config.statement_type)
    statement_class = STATEMENT_CLASSES[config.statement_type]
    return statement_class(parser.pages, bank.name, config, parser.file_path)
