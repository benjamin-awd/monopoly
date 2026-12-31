import re

from monopoly.banks.base import BankBase
from monopoly.config import MultilineConfig, PaymentSummaryConfig, PointsSummaryConfig, StatementConfig
from monopoly.constants import EntryType, SharedPatterns
from monopoly.constants.date import ISO8601
from monopoly.identifiers import MetadataIdentifier, TextIdentifier


class Uob(BankBase):
    name = "uob"

    credit = StatementConfig(
        currency="SGD",
        statement_type=EntryType.CREDIT,
        statement_date_pattern=re.compile(rf"Statement Date.*{ISO8601.DD_MMM_YYYY}"),
        # card number in the summary block, e.g. "4000-0000-0000-6042"
        account_pattern=re.compile(r"\b(?P<account>\d{4}-\d{4}-\d{4}-\d{4})"),
        account_details_patterns=(
            # summary row: "UOB ONE CARD   4000-0000-0000-6042   NAME   382.45   50.00"
            re.compile(
                r"^ *(?P<name>\S.*?) {2,}(?P<account>\d{4}-\d{4}-\d{4}-\d{4}) .*?"
                r" {2,}(?P<amount>[\d,]+\.\d{2})(?: ?(?P<direction>CR))? +[\d,]+\.\d{2}",
                re.MULTILINE,
            ),
            # a statement in credit has no summary, only the card's heading and closing line
            re.compile(r"^ *(?P<name>\S+(?: \S+)*) *\n\s*(?P<account>\d{4}-\d{4}-\d{4}-\d{4}) ", re.MULTILINE),
            re.compile(r"TOTAL BALANCE FOR .*? {2,}(?P<amount>[\d,]+\.\d{2})(?: ?(?P<direction>CR))?"),
        ),
        header_pattern=re.compile(r"(Description of Transaction.*Transaction Amount)"),
        prev_balance_pattern=re.compile(
            r"(?P<description>PREVIOUS BALANCE?)\s+" + SharedPatterns.AMOUNT_EXTENDED_WITHOUT_EOL
        ),
        transaction_pattern=re.compile(
            rf"(?P<posting_date>{ISO8601.DD_MMM})\s+"
            rf"(?P<transaction_date>{ISO8601.DD_MMM})\s+" + SharedPatterns.DESCRIPTION + SharedPatterns.AMOUNT_EXTENDED
        ),
        multiline_config=MultilineConfig(multiline_descriptions=True),
        transaction_date_format="%d %b",
        payment_summary_config=PaymentSummaryConfig(
            # "Payment Summary" block on page 1; matches both older and current
            # (Oct 2025+) labels. Multi-card statements show the combined total.
            payment_due_date=re.compile(r"\b(?:Payment )?Due Date\s+(?P<due_date>\d{1,2}\s+\w{3}\s+\d{4})"),
            total_amount_due=re.compile(
                r"(?:Total Amount Due|Amount to Pay)\s+SGD\s*(?P<amount>" + SharedPatterns.COMMA_FORMAT + r")"
            ),
            minimum_payment=re.compile(
                r"Minimum Payment(?: Due)?\s+SGD\s*(?P<amount>" + SharedPatterns.COMMA_FORMAT + r")"
            ),
        ),
        points_summary_config=PointsSummaryConfig(
            program="UNI$",
            # "Rewards Summary" row, whose card number is "-" for points that cards share:
            # "UNI$   -   200.00   1,500.00   0.00   0.00   1,700.00   0.00   31/12/2026"
            pattern=re.compile(
                r"^ *UNI\$ +\S+"
                r" +(?P<previous>-?\d[\d,]*\.\d{2})"
                r" +(?P<earned>-?\d[\d,]*\.\d{2})"
                r" +(?P<redeemed>-?\d[\d,]*\.\d{2})"
                r" +(?P<adjusted>-?\d[\d,]*\.\d{2})"
                r" +(?P<balance>-?\d[\d,]*\.\d{2})"
                r"(?: +(?P<expiring>-?\d[\d,]*\.\d{2}) +(?P<expiry_date>\d{2}/\d{2}/\d{4}))?",
                re.MULTILINE,
            ),
        ),
    )

    debit = StatementConfig(
        currency="SGD",
        statement_type=EntryType.DEBIT,
        statement_date_pattern=re.compile(rf"Period: .* to {ISO8601.DD_MMM_YYYY}"),
        # period end is the "to" date above; period start is the first "Period:" date
        period_start_pattern=re.compile(r"Period:\s+(\d{1,2} \w{3} \d{4})"),
        # heading above each account's transactions, e.g. "UOB One Account 123-456-789-0";
        # anchored so a number quoted inside a transaction never opens a section
        account_pattern=re.compile(r"^\s*[A-Za-z]\D*\s(?P<account>\d{3}-\d{3}-\d{3}-\d)(?:\s+\(continued\))?\s*$"),
        account_details_patterns=(
            re.compile(r"^ *(?P<name>[A-Za-z][^\d\n]*?) +(?P<account>\d{3}-\d{3}-\d{3}-\d)\b", re.MULTILINE),
        ),
        header_pattern=re.compile(r"(Date.*Description.*Withdrawals.*Deposits.*Balance)"),
        transaction_pattern=re.compile(
            rf"(?P<transaction_date>{ISO8601.DD_MMM})\s+"
            + SharedPatterns.DESCRIPTION
            + SharedPatterns.AMOUNT_EXTENDED_WITHOUT_EOL
            # a running balance is always present, so require it to avoid matching
            # single-number lines like "BALANCE B/F" or summary-page amounts
            + rf"(?P<balance>{SharedPatterns.COMMA_FORMAT})$"
        ),
        transaction_bound=170,
        multiline_config=MultilineConfig(multiline_descriptions=True),
        transaction_date_format="%d %b",
    )

    identifiers = [
        [
            MetadataIdentifier(
                creator="Vault Rendering Engine",
                producer="Rendering Engine",
            ),
        ],
        [TextIdentifier("card.centre@uobgroup.com")],
        [TextIdentifier("customer.service@uobgroup.com")],
    ]
    statement_configs = [credit, debit]
