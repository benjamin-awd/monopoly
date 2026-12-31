import re

from monopoly.banks.base import BankBase
from monopoly.config import MultilineConfig, PaymentSummaryConfig, PointsSummaryConfig, StatementConfig
from monopoly.constants import EntryType, SharedPatterns
from monopoly.constants.date import ISO8601
from monopoly.identifiers import MetadataIdentifier, TextIdentifier

# Each account's table on a consolidated statement opens with "<account name>   Account No. 123-456789-0"
CONSOLIDATED_ACCOUNT = re.compile(r"Account No\.\s*(?P<account>\d{3}-\d{1,6}-\d{1,6})")
# The name before the number: "Details of Your DBS Savings Plus Account   Account No.: 098-7-654321"
ACCOUNT_NAME = re.compile(
    r"^ *(?:Details of Your )?(?P<name>\S.*?) {2,}Account No\.:? *(?P<account>[\d-]+)", re.MULTILINE
)
# A multi-currency account (e.g. DBS eMulti-Currency Autosave) prints a section per currency, each headed
# "CURRENCY: UNITED STATES DOLLAR"; a single-currency account prints one "CURRENCY: SINGAPORE DOLLAR".
CONSOLIDATED_CURRENCY = re.compile(r"^\s*CURRENCY:\s+(?P<currency>[A-Z][A-Z ]*[A-Z])\s*$")
# A non-empty description: an account's closing line ("30/06/2023 ... 20.66") has a date and its balance
# only, which would otherwise read as a deposit of that balance
NONEMPTY_DESCRIPTION = r"(?P<description>\S.*?)\s+"


class Dbs(BankBase):
    name = "dbs"

    credit = StatementConfig(
        currency="SGD",
        statement_type=EntryType.CREDIT,
        statement_date_pattern=ISO8601.DD_MMM_YYYY.regex,
        # card number in the header block, e.g. "... CARD NO.: 4111 2222 3333 4444"
        account_pattern=re.compile(r"(?i)CARD NO\.:\s*(?P<account>\d{4}(?:\s+\d{4}){3})"),
        account_details_patterns=(
            re.compile(r"^ *(?P<name>\S.*?) +CARD NO\.: *(?P<account>\d{4}(?: +\d{4}){3})", re.MULTILINE),
            # payment coupon: "DBS ESSO PLATINUM   $ 550.00   $ 50.00   4111 2222 3333 4444"
            re.compile(
                r"^.*?\$ *(?P<amount>[\d,]+\.\d{2})(?: ?(?P<direction>CR))? +\$ *[\d,]+\.\d{2}"
                r".*? {2,}(?P<account>\d{4}(?: \d{4}){3})\b",
                re.MULTILINE,
            ),
        ),
        header_pattern=re.compile(r"(DATE.*DESCRIPTION.*AMOUNT)"),
        transaction_date_format="%d %b",
        transaction_pattern=re.compile(
            rf"(?P<transaction_date>{ISO8601.DD_MMM})\s+" + SharedPatterns.DESCRIPTION + SharedPatterns.AMOUNT_EXTENDED
        ),
        prev_balance_pattern=re.compile(
            r"(?P<description>PREVIOUS BALANCE?)\s+" + SharedPatterns.AMOUNT_EXTENDED_WITHOUT_EOL
        ),
        payment_summary_config=PaymentSummaryConfig(
            # top summary row: "15 Oct 2023   $25,000.00   $509.08   09 Nov 2023"
            #                  (statement date, credit limit, min payment, due date)
            payment_due_date=re.compile(
                r"\d{1,2}\s+\w{3}\s+\d{4}\s+\$[\d,]+\.\d{2}\s+\$[\d,]+\.\d{2}\s+"
                r"(?P<due_date>\d{1,2}\s+\w{3}\s+\d{4})"
            ),
            # payment coupon: "TOTAL   $ 16,969.17   $ 509.08"
            total_amount_due=re.compile(
                r"TOTAL\s+\$\s*(?P<amount>" + SharedPatterns.COMMA_FORMAT + r")\s+\$\s*[\d,]+\.\d{2}"
            ),
            minimum_payment=re.compile(
                r"TOTAL\s+\$\s*[\d,]+\.\d{2}\s+\$\s*(?P<amount>" + SharedPatterns.COMMA_FORMAT + r")"
            ),
        ),
        points_summary_config=PointsSummaryConfig(
            program="DBS Points",
            # a row for each card, then their total, with any expiry date in the heading:
            # "TOTAL   2,000   3,000   1,500   3,500   0"
            pattern=re.compile(
                r"DBS POINTS SUMMARY"
                r"(?:(?:.*\n){1,5}?.* (?P<expiry_date>\d{1,2} [A-Z]{3} \d{4}) *)?"
                r"(?:.*\n){1,30}? *TOTAL"
                r" +(?P<previous>-?\d[\d,]*)"
                r" +(?P<earned>-?\d[\d,]*)"
                r" +(?P<redeemed>-?\d[\d,]*)"
                r" +(?P<balance>-?\d[\d,]*)"
                r"(?: +(?P<expiring>-?\d[\d,]*))?"
            ),
        ),
    )

    debit = StatementConfig(
        currency="SGD",
        statement_type=EntryType.DEBIT,
        statement_date_pattern=ISO8601.DD_MMM_YYYY.regex,
        # account number in the header block, e.g. "Account No.: 098-7-654321"
        account_pattern=re.compile(r"(?i)Account No\.:\s*(?P<account>[\d-]+)"),
        account_details_patterns=(ACCOUNT_NAME,),
        multiline_config=MultilineConfig(
            multiline_descriptions=True,
            description_margin=10,  # Allow for indented PayNow/transaction details
        ),
        header_pattern=re.compile(r"(WITHDRAWAL.*DEPOSIT.*BALANCE)"),
        transaction_date_format="%d %b",
        transaction_pattern=re.compile(
            rf"(?P<transaction_date>{ISO8601.DD_MMM})\s+"
            + SharedPatterns.DESCRIPTION
            + SharedPatterns.AMOUNT_EXTENDED_WITHOUT_EOL
        ),
        transaction_bound=170,
    )

    consolidated = StatementConfig(
        currency="SGD",
        statement_type=EntryType.DEBIT,
        statement_date_pattern=re.compile(rf"Details as at {ISO8601.DD_MMM_YYYY}"),
        # the account table headers repeat on every page; the account summary above them can print the
        # number truncated, so it isn't used
        account_pattern=CONSOLIDATED_ACCOUNT,
        account_details_patterns=(ACCOUNT_NAME,),
        currency_pattern=CONSOLIDATED_CURRENCY,
        multiline_config=MultilineConfig(
            multiline_descriptions=True,
            description_margin=10,  # Allow for indented PayNow/transaction details
        ),
        header_pattern=re.compile(r"(\s*Date\s+Description\s+Withdrawal.*)"),
        transaction_date_format="%d/%m/%Y",
        transaction_pattern=re.compile(
            rf"(?P<transaction_date>{ISO8601.DD_MM_YYYY})\s+"
            + NONEMPTY_DESCRIPTION
            + SharedPatterns.AMOUNT_EXTENDED_WITHOUT_EOL
        ),
        # Later pages of a consolidated statement indent the table further right
        # than the first page (Balance column drifts 210 -> 223 -> 234), pushing
        # the withdrawal/deposit amount column to col 223 on some pages. 230 keeps
        # those real amounts while still rejecting balance-only summary lines,
        # whose amounts land at col 239+.
        transaction_bound=230,
    )

    # DBS/POSB consolidated statements issued before mid-2021 were rendered by StreamServe: each account's
    # table has a "Date Description Withdrawal Deposit Balance" header (no "(-)"/"(+)" markers) and "03 Jun"
    # dates. They also carry a debit card summary whose "DATE DESCRIPTION ... AMOUNT" header would match the
    # credit config, so this config is tried first; its header doesn't occur in any other DBS layout.
    consolidated_legacy = StatementConfig(
        currency="SGD",
        statement_type=EntryType.DEBIT,
        statement_date_pattern=re.compile(rf"As at {ISO8601.DD_MMM_YYYY}"),
        account_pattern=CONSOLIDATED_ACCOUNT,
        account_details_patterns=(ACCOUNT_NAME,),
        multiline_config=MultilineConfig(
            multiline_descriptions=True,
            description_margin=10,
        ),
        header_pattern=re.compile(r"(Date\s+Description\s+Withdrawal\s+Deposit\s+Balance)"),
        transaction_date_format="%d %b",
        # Account rows are dated in title case ("03 Jun"); the debit card summary that follows the accounts
        # prints its months in capitals ("31 MAY") and lists card spending already in the accounts, so
        # matching title-case months only keeps it out.
        transaction_pattern=re.compile(
            r"\b"
            + SharedPatterns.TRANSACTION_DATE_ABBREVIATED_PROPER_CASE
            + NONEMPTY_DESCRIPTION
            + SharedPatterns.AMOUNT_EXTENDED_WITHOUT_EOL
        ),
    )

    identifiers = [
        [
            TextIdentifier("DBS"),
            MetadataIdentifier(creator="Quadient CXM AG"),
        ],
        [
            TextIdentifier("DBS"),
            MetadataIdentifier(creator="Quadient"),
        ],
        # Statements issued before mid-2021 were rendered by StreamServe, with creator "DBS"
        [
            TextIdentifier("DBS"),
            MetadataIdentifier(creator="DBS", producer="StreamServe"),
        ],
        # ...and DBS/POSB consolidated statements of that time, whose creator is empty
        [
            TextIdentifier("DBS Bank Ltd"),
            TextIdentifier("CONSOLIDATED STATEMENT"),
            MetadataIdentifier(producer="StreamServe"),
        ],
    ]

    statement_configs = [consolidated_legacy, credit, consolidated, debit]
