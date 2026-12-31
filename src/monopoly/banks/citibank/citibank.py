import re

from monopoly.banks.base import BankBase
from monopoly.config import DateOrder, PaymentSummaryConfig, PdfConfig, PointsSummaryConfig, StatementConfig
from monopoly.constants import EntryType, SharedPatterns
from monopoly.constants.date import ISO8601
from monopoly.identifiers import MetadataIdentifier, TextIdentifier


class Citibank(BankBase):
    name = "citibank"

    credit = StatementConfig(
        currency="SGD",
        statement_type=EntryType.CREDIT,
        statement_date_pattern=re.compile(r"Statement\sDate\s+(.*)"),
        # card number under the "ACCOUNT NUMBER" column, e.g. "4111 2233 4455 6677"
        account_pattern=re.compile(r"\b(?P<account>\d{4} \d{4} \d{4} \d{4})\b"),
        account_details_patterns=(
            # section heading: "CITI PRESTIGE MASTERCARD 4111 2233 4455 6677"
            re.compile(r"^ *(?P<name>CITI[^\d\n]*?) +(?P<account>\d{4} \d{4} \d{4} \d{4})\b", re.MULTILINE),
            # payment slip row, spaced or not: "4111 2233 4455 6677   310.80   50.00"
            re.compile(
                r"^ *(?P<account>\d{4} ?\d{4} ?\d{4} ?\d{4}) {2,}(?P<amount>[\d,]+\.\d{2}) {2,}[\d,]+\.\d{2} *$",
                re.MULTILINE,
            ),
        ),
        header_pattern=re.compile(r"(DATE.*DESCRIPTION.*AMOUNT)"),
        transaction_date_format="%d %b",
        prev_balance_pattern=re.compile(
            r"(?P<description>BALANCE PREVIOUS STATEMENT?)\s+" + SharedPatterns.AMOUNT_EXTENDED_WITHOUT_EOL
        ),
        transaction_pattern=re.compile(
            rf"(?P<transaction_date>{ISO8601.DD_MMM})\s+" + SharedPatterns.DESCRIPTION + SharedPatterns.AMOUNT_EXTENDED
        ),
        filename_fallback_pattern=re.compile(r"_([A-Za-z]{3})(\d{4})"),
        payment_summary_config=PaymentSummaryConfig(
            # summary block: "Payment Due Date   March 12, 2022"
            payment_due_date=re.compile(r"Payment Due Date\s*:?\s*(?P<due_date>[A-Z][a-z]+ \d{1,2}, \d{4})"),
            # Citibank bills the full current balance: "Current Balance   $1,060.88"
            total_amount_due=re.compile(r"Current Balance\s+\$\s*(?P<amount>" + SharedPatterns.COMMA_FORMAT + r")"),
            minimum_payment=re.compile(
                r"Total Minimum Payment\s+\$\s*(?P<amount>" + SharedPatterns.COMMA_FORMAT + r")"
            ),
        ),
        points_summary_config=PointsSummaryConfig(
            program="ThankYou Points",
            # the only row of figures under its heading:
            # "9,000   500   4,500   0   0   0   14,000"
            pattern=re.compile(
                r"THANKYOU POINTS BALANCE SUMMARY(?:.*\n){1,11}?"
                r" *(?P<previous>-?\d[\d,]*)"
                r" +(?P<earned>-?\d[\d,]*)"
                r" +(?P<bonus>-?\d[\d,]*)"
                r" +(?P<adjusted>-?\d[\d,]*)"
                r" +(?P<redeemed>-?\d[\d,]*)"
                r" +(?P<expired>-?\d[\d,]*)"
                r" +(?P<balance>-?\d[\d,]*)"
                r" *$",
                re.MULTILINE,
            ),
        ),
    )

    credit_us = StatementConfig(
        currency="USD",
        statement_type=EntryType.CREDIT,
        statement_date_pattern=re.compile(r"Billing Period:\s+\d{2}/\d{2}/\d{2}-(\d{2}/\d{2}/\d{2})"),
        statement_date_order=DateOrder("MDY"),
        transaction_date_order=DateOrder("MDY"),
        header_pattern=re.compile(r"(date\s+date\s+Description\s+Amount)", re.IGNORECASE),
        transaction_date_format="%m/%d",
        transaction_pattern=re.compile(
            rf"(?P<transaction_date>{ISO8601.MM_DD})\s+"
            rf"(?:(?P<posting_date>{ISO8601.MM_DD})\s+)?"
            + SharedPatterns.DESCRIPTION
            + r"(?P<direction>\-)?"
            + r"\$(?P<amount>"
            + SharedPatterns.COMMA_FORMAT
            + r")"
        ),
    )

    pdf_config = PdfConfig(
        remove_vertical_text=True,
    )

    identifiers = [
        [
            MetadataIdentifier(
                creator="Ricoh Americas Corporation, AFP2PDF",
                producer="Ricoh Americas Corporation, AFP2PDF",
            )
        ],
        [
            MetadataIdentifier(author="Citibank, N.A."),
            TextIdentifier("citicards.com"),
        ],
    ]

    statement_configs = [credit, credit_us]
