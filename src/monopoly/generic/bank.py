import logging
from functools import cached_property
from typing import ClassVar

from monopoly.banks import BankBase
from monopoly.config import DateOrder, MultilineConfig, PdfConfig, StatementConfig
from monopoly.constants import EntryType
from monopoly.pdf import PdfParser

from .generic import DatePatternAnalyzer

logger = logging.getLogger(__name__)


class GenericBank(BankBase):
    identifiers: ClassVar[list] = []
    statement_configs: ClassVar[list[StatementConfig]] = []
    name = "generic"
    pdf_config = PdfConfig(remove_vertical_text=True)
    """Bank with no fixed config: it is synthesised per document by GenericConfigBuilder."""

    @classmethod
    def select_config(cls, parser: PdfParser) -> StatementConfig:
        return GenericConfigBuilder(parser).config


class GenericConfigBuilder:
    """Synthesise a statement config from the detected date pattern."""

    def __init__(self, parser: PdfParser):
        self.analyzer = DatePatternAnalyzer(parser.pages, parser.metadata_identifier)

    @cached_property
    def _date_order(self):
        pattern_name = self.analyzer.pattern.name
        if pattern_name.startswith(("mm_", "mmm_")):
            return DateOrder("MDY")
        return DateOrder("DMY")

    @cached_property
    def config(self) -> StatementConfig:
        logger.debug("Creating %s statement config", self.statement_type)
        is_credit = self.statement_type == EntryType.CREDIT
        prev_balance_pattern = self.analyzer.create_previous_balance_regex() if is_credit else None
        return StatementConfig(
            statement_type=self.statement_type,
            prev_balance_pattern=prev_balance_pattern,
            transaction_pattern=self.analyzer.transaction_pattern,
            transaction_date_format=self.analyzer.transaction_date_format,
            statement_date_pattern=self.analyzer.create_statement_date_pattern(),
            header_pattern=self.analyzer.create_header_pattern(),
            multiline_config=MultilineConfig(self.analyzer.check_if_multiline()),
            transaction_date_order=self._date_order,
            statement_date_order=self._date_order,
        )

    @cached_property
    def statement_type(self):
        return self.analyzer.get_statement_type()
