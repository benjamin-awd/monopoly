import re

from monopoly.banks.base import BankBase
from monopoly.config import MultilineConfig, PaymentSummaryConfig, PdfConfig, PointsSummaryConfig, StatementConfig
from monopoly.constants import EntryType, SharedPatterns
from monopoly.constants.date import ISO8601
from monopoly.identifiers import IdentifierGroup, MetadataIdentifier, TextIdentifier


class Hsbc(BankBase):
    name = "hsbc"

    credit = StatementConfig(
        currency="SGD",
        statement_type=EntryType.CREDIT,
        statement_date_pattern=re.compile(rf"From \d{{2}} \w{{3}} \d{{4}} to {ISO8601.DD_MMM_YYYY}"),
        # period end is the "to" date above; period start is the "From" date
        period_start_pattern=re.compile(r"From\s+(\d{1,2} \w{3} \d{4})\s+to"),
        # masked card number in the addressee block, e.g. "4000-XXXX-XXXX-9021"
        account_pattern=re.compile(r"\b(?P<account>\d{4}-[\dX]{4}-[\dX]{4}-\d{4})"),
        # a title on its own line, in capitals: "HSBC TRAVELONE"
        account_details_patterns=(re.compile(r"^ *(?P<name>HSBC [A-Z][A-Z0-9 +]*?) *$", re.MULTILINE),),
        header_pattern=re.compile(r"(DATE.*DESCRIPTION.*AMOUNT)"),
        prev_balance_pattern=re.compile(
            r"(?P<description>Previous Statement Balance?)\s+" + SharedPatterns.AMOUNT_EXTENDED_WITHOUT_EOL
        ),
        transaction_pattern=re.compile(
            rf"(?P<posting_date>{ISO8601.DD_MMM_RELAXED})\s+"
            rf"(?P<transaction_date>{ISO8601.DD_MMM_RELAXED})\s+"
            + SharedPatterns.DESCRIPTION
            + SharedPatterns.AMOUNT_EXTENDED
        ),
        transaction_date_format="%d %b",
        multiline_config=MultilineConfig(multiline_descriptions=True),
        payment_summary_config=PaymentSummaryConfig(
            # HSBC prints no payment due date. "Total Due" and "Minimum" share one
            # row, whose prefix differs by statement vintage: the bank's "PO Box 896"
            # return address (older) or the "...to <date>" statement period (newer).
            total_amount_due=re.compile(
                r"(?:PO Box 896|to \d{1,2} \w{3} \d{4})\s+"
                r"(?P<amount>" + SharedPatterns.COMMA_FORMAT + r")\s+" + SharedPatterns.COMMA_FORMAT
            ),
            minimum_payment=re.compile(
                r"(?:PO Box 896|to \d{1,2} \w{3} \d{4})\s+"
                + SharedPatterns.COMMA_FORMAT
                + r"\s+(?P<amount>"
                + SharedPatterns.COMMA_FORMAT
                + r")"
            ),
        ),
        points_summary_config=PointsSummaryConfig(
            program="Reward Points",
            # a box with a row for each figure, whose labels and order differ by statement vintage
            pattern=re.compile(
                r"(?:Previous Earned Points|Points Carried Forward).*?(?P<previous>-?\d[\d,]*)"
                r"|Points Earned.*?(?P<earned>-?\d[\d,]*)"
                r"|Bonus Points.*?(?P<bonus>-?\d[\d,]*)"
                r"|Points Redeemed.*?(?P<redeemed>-?\d[\d,]*)"
                r"|Points Expired.*?(?P<expired>-?\d[\d,]*)"
                r"|Points Adjusted.*?(?P<adjusted>-?\d[\d,]*)"
                r"|Total Points (?:Balance|Available).*?(?P<balance>-?\d[\d,]*)"
                # "Expiring Points - Mar 28   400", or "Points Expiring" and a row for each of
                # the next four months, of which the first with any points counts
                r"|(?:Expiring Points|Points Expiring(?:.*\n){0,3}?.*)"
                r" [-\u2013] (?P<expiry_date>[A-Z][a-z]{2} \d{2}) +(?P<expiring>[1-9][\d,]*) *$",
                re.MULTILINE,
            ),
        ),
    )

    email_statement_identifier: IdentifierGroup = [
        MetadataIdentifier(
            title="PRJ_BEAGLE_ST_CNS_SGH_APP_Orchid",
            author="Registered to:",
            creator="OpenText Exstream",
        ),
        TextIdentifier("HSBC"),
    ]

    web_and_mobile_statement_identifier_v20: IdentifierGroup = [
        MetadataIdentifier(format="PDF 1.7", producer="OpenText Output Transformation Engine - 20.4"),
    ]

    web_and_mobile_statement_identifier_v24: IdentifierGroup = [
        MetadataIdentifier(format="PDF 1.7", producer="OpenText Output Transformation Engine - 24.4"),
    ]

    pdf_config = PdfConfig(
        page_bbox=(0, 0, 379, 840),
    )

    identifiers = [
        email_statement_identifier,
        web_and_mobile_statement_identifier_v20,
        web_and_mobile_statement_identifier_v24,
    ]

    statement_configs = [credit]
