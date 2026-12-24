import re

from monopoly.banks.base import BankBase
from monopoly.config import StatementConfig
from monopoly.constants import EntryType, SharedPatterns
from monopoly.constants.date import ISO8601
from monopoly.identifiers import MetadataIdentifier


class NatWest(BankBase):
    """NatWest (UK) credit cards: the "Transactions" PDF exported from online banking."""

    name = "natwest"

    transactions_export = StatementConfig(
        currency="GBP",
        statement_type=EntryType.CREDIT,
        # e.g. "Showing: 16 Jan 2025 to 15 Jan 2026, All Transactions"
        statement_date_pattern=re.compile(rf"Showing: .+? to {ISO8601.DD_MMM_YYYY}"),
        period_start_pattern=re.compile(rf"Showing: {ISO8601.DD_MMM_YYYY} to"),
        # e.g. "Card number: 400000******2468"
        account_pattern=re.compile(r"Card number:\s+(?P<account>[\d*]+)"),
        account_details_patterns=(re.compile(r"Account name: *(?P<name>\S.*?) *$", re.MULTILINE),),
        header_pattern=re.compile(r"(Posting date\s+Type\s+Description\s+Paid in\s+Paid out)"),
        # refunds are typed PURCHASE too, so the direction comes from the column;
        # a "-" before the amount is the end of the description
        transaction_pattern=re.compile(
            rf"^\s*(?P<transaction_date>{ISO8601.DD_MMM_YYYY})\s+"
            r"\S+(?: \S+)*\s{2,}" + SharedPatterns.DESCRIPTION + rf"£(?P<amount>{SharedPatterns.COMMA_FORMAT})\s*$"
        ),
        transaction_date_format="%d %b %Y",
        # no totals are printed
        safety_check=False,
    )

    identifiers = [[MetadataIdentifier(author="National Westminster Bank plc", title="Transactions")]]

    statement_configs = [transactions_export]
