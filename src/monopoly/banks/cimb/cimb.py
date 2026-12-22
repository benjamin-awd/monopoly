import re

from monopoly.banks.base import BankBase
from monopoly.config import PaymentSummaryConfig, StatementConfig
from monopoly.constants import EntryType, SharedPatterns
from monopoly.identifiers import MetadataIdentifier, TextIdentifier

CARD_NUMBER = r"\d{4}-\d{4}-\d{4}-\d{4}"
MONEY = r"S\$[\d,]+\.\d{2}"


class Cimb(BankBase):
    name = "cimb"

    credit = StatementConfig(
        currency="SGD",
        statement_type=EntryType.CREDIT,
        # the summary row under "Statement Date  Credit Limit  Minimum Payment ..."
        statement_date_pattern=re.compile(r"^\s+(\d{2} \w{3} \d{4})\s+S\$[\d,]+\s+S\$"),
        # each card's section opens with e.g. "CIMB VISA SIGNATURE 4000-0000-0000-1234 NAME"
        account_pattern=re.compile(rf"^CIMB .*?(?P<account>{CARD_NUMBER})"),
        # the payment slip row, as below
        account_details_patterns=(
            re.compile(
                rf"^ *(?P<name>CIMB .*?) +(?P<account>{CARD_NUMBER}) +S\$(?P<amount>[\d,]+\.\d{{2}}) +{MONEY}",
                re.MULTILINE,
            ),
        ),
        header_pattern=re.compile(r"Post\s+Transaction\s+Description of Transaction"),
        prev_balance_pattern=re.compile(
            r"(?P<description>PREVIOUS BALANCE)\s+" + SharedPatterns.AMOUNT_EXTENDED_WITHOUT_EOL
        ),
        transaction_pattern=re.compile(
            r"(?P<posting_date>\d{2}/\d{2})\s+"
            r"(?P<transaction_date>\d{2}/\d{2})\s+" + SharedPatterns.DESCRIPTION + SharedPatterns.AMOUNT_EXTENDED
        ),
        transaction_date_format="%d/%m",
        payment_summary_config=PaymentSummaryConfig(
            # the payment slip row: card number, current balance, minimum payment, due date
            payment_due_date=re.compile(rf"{CARD_NUMBER}\s+{MONEY}\s+{MONEY}\s+(?P<due_date>\d{{2}} \w{{3}} \d{{4}})"),
            total_amount_due=re.compile(rf"{CARD_NUMBER}\s+S\$(?P<amount>[\d,]+\.\d{{2}})\s+{MONEY}"),
            minimum_payment=re.compile(rf"{CARD_NUMBER}\s+{MONEY}\s+S\$(?P<amount>[\d,]+\.\d{{2}})"),
        ),
    )

    identifiers = [
        [
            TextIdentifier("CIMB Bank Berhad"),
            MetadataIdentifier(creator="PDF/PReS"),
        ],
    ]

    statement_configs = [credit]
