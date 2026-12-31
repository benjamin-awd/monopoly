"""Rewards points, on synthetic lines laid out like each bank's statement."""

from datetime import date

import pymupdf
import pytest

from monopoly.banks import Citibank, Dbs, Hsbc, Ocbc, Uob
from monopoly.pdf import PdfDocument, PdfPage, PdfParser
from monopoly.statements import PointsSummary
from monopoly.statements.points_summary import PointsSummaryExtractor

UOB = [
    "         Rewards Summary",
    "",
    "                    Card Number               Previous",
    "                                              Balance      + Earned -       Used    + Adjustment",
    "",
    (
        "   UNI$              -                        1,200.00       350.00       1,000.00     -50.00"
        "        500.00            100.00     31/03/2024"
    ),
    "",
    "   Denomination of UNI$ are expressed in points.",
]
CITI = [
    "YOUR CITI THANKYOU POINTS BALANCE SUMMARY: (S$1.00 SPENDING = 1 POINT)",
    "",
    "     POINTS                  POINTS                   Bonus           POINTS          POINTS         POINTS      TOTAL",
    " carried forward        earned this month             POINTS        adjusted this  redeemed this  expired this  AVAILABLE",
    "                    +                       +    earned this month   +    month   -    month    -    month     =",
    "",
    "    12,000                    300                     2,700              0          5,000         1,000         9,000",
    "\x0c",
]

# the box is beside the statement's own text, on the same lines
HSBC_OLDER = [
    "Statement From 21 JAN 2024 to 20 FEB 2024                            REWARDS SUMMARY",
    "Please examine this statement immediately.                           Previous Earned Points                2,000",
    "",
    "be charged to your card account.                                     Points Earned                           300",
    "on your card account.                                                Points Adjusted                       1,200",
    "                                                                     Points Redeemed                       1,000",
    "all new purchase and cash transactions.                              Total Points Balance                  2,500",
    "DATE              DATE          DESCRIPTION          AMOUNT(SGD)     Expiring Points - Feb 27                400",
]
HSBC_CURRENT = [
    "REWARDS SUMMARY",
    "Points Carried Forward                             5,000",
    "Points Earned                     (+)                 600",
    "Bonus Points                      (+)               1,800",
    "Points Redeemed                   (+)               4,000",
    "Points Expired                    (+)                 100",
    "Points Adjusted                   (+)                 -50",
    "Total Points Available                              3,250",
    "Points Expiring \u2013 Mar 24                                0",
    "                \u2013 Apr 24                                0",
    "                \u2013 May 24                              250",
    "                \u2013 Jun 24                              700",
]
DBS = [
    "DBS VISA/MASTERCARD/AMEX CARD - DBS POINTS SUMMARY (AS OF THIS STATEMENT)",
    "CARD NUMBER                  BALANCE AS OF LAST         EARNED/        REDEEMED/        BALANCE        EXPIRING ON",
    "                             STATEMENT                  ADJUSTED       EXPIRED                         31 MAR 2024",
    "",
    "4000 1234 1234 1231          500                        100            0                600            200",
    "4000 5678 5678 5671          1,500                      900            1,000            1,400          No Expiry",
    "",
    "TOTAL                        2,000                      1,000          1,000            2,000          200",
]


def _extract(lines: list[str], config=Uob.credit) -> list[PointsSummary]:
    pages = [PdfPage("cover"), PdfPage("\n".join(lines))]
    return PointsSummaryExtractor(pages, config).extract()


def test_uob_points():
    assert _extract(UOB) == [
        PointsSummary(
            program="UNI$",
            previous=1200,
            earned=350,
            redeemed=1000,
            adjusted=-50,
            balance=500,
            expiring=100,
            expiry_date=date(2024, 3, 31),
        )
    ]


def test_citibank_points():
    assert _extract(CITI, Citibank.credit) == [
        PointsSummary(
            program="ThankYou Points",
            previous=12000,
            earned=300,
            bonus=2700,
            adjusted=0,
            redeemed=5000,
            expired=1000,
            balance=9000,
        )
    ]


def test_hsbc_points_in_the_older_layout():
    assert _extract(HSBC_OLDER, Hsbc.credit) == [
        PointsSummary(
            program="Reward Points",
            previous=2000,
            earned=300,
            adjusted=1200,
            redeemed=1000,
            balance=2500,
            expiring=400,
            expiry_date=date(2027, 2, 28),
        )
    ]


def test_hsbc_points_in_the_current_layout():
    """Of the months listed, the first with points to lose counts."""
    assert _extract(HSBC_CURRENT, Hsbc.credit) == [
        PointsSummary(
            program="Reward Points",
            previous=5000,
            earned=600,
            bonus=1800,
            redeemed=4000,
            expired=100,
            adjusted=-50,
            balance=3250,
            expiring=250,
            expiry_date=date(2024, 5, 31),
        )
    ]


def test_dbs_points_are_the_total_of_its_cards():
    assert _extract(DBS, Dbs.credit) == [
        PointsSummary(
            program="DBS Points",
            previous=2000,
            earned=1000,
            redeemed=1000,
            balance=2000,
            expiring=200,
            expiry_date=date(2024, 3, 31),
        )
    ]


def test_points_are_read_from_what_the_page_box_leaves_out():
    page = PdfPage("cropped", uncropped_text="\n".join(HSBC_CURRENT))

    assert len(PointsSummaryExtractor([page], Hsbc.credit).extract()) == 1


def _pdf(text: str) -> bytes:
    document = pymupdf.open()
    document.new_page(width=595, height=842).insert_text((50, 50), text)
    return document.tobytes()


def _replaced(lines: list[str], *swaps: tuple[str, str]) -> list[str]:
    text = "\n".join(lines)
    for printed, instead in swaps:
        assert printed in text
        text = text.replace(printed, instead)
    return text.split("\n")


def test_a_refund_can_take_back_more_than_was_earned():
    uob = _replaced(UOB, ("   350.00", "  -350.00"), ("  500.00", " -200.00"))
    dbs = [
        *DBS[:-1],
        "TOTAL                        200                        -500           0                -300           0",
    ]

    assert [(s.earned, s.balance) for s in _extract(uob)] == [(-350, -200)]
    assert [(s.earned, s.balance) for s in _extract(dbs, Dbs.credit)] == [(-500, -300)]


def test_dbs_points_that_never_expire():
    [summary] = _extract(_replaced(DBS, ("31 MAR 2024", "No Expiry  ")), Dbs.credit)

    assert (summary.balance, summary.expiry_date) == (2000, None)


def test_hsbc_transaction_is_not_taken_for_expiring_points():
    row = "12 Dec            11 Dec        HOTEL DEPOSIT - Dec 24        150.00"
    lines = _replaced(HSBC_OLDER, ("Feb 27                400", "Feb 27                  0"))

    [summary] = _extract([*lines, row, ""], Hsbc.credit)

    assert (summary.expiring, summary.expiry_date) == (None, None)


@pytest.mark.parametrize("figure", ["5,000", "  600", "3,250"], ids=["previous", "earned", "balance"])
def test_a_figure_with_no_digits_is_not_read(figure):
    assert _extract(_replaced(HSBC_CURRENT, (figure, "    ,")), Hsbc.credit) == []


def test_statement_is_read_when_its_uncropped_text_is_not(monkeypatch):
    document = PdfDocument(file_bytes=_pdf("Previous Statement Balance"))
    readings = iter([RuntimeError("Unable to retrieve pages"), ["the cropped page"]])

    def to_text(_):
        reading = next(readings)
        if isinstance(reading, Exception):
            raise reading
        return reading

    monkeypatch.setattr(PdfParser, "_to_text", staticmethod(to_text))

    assert PdfParser(Hsbc, document).pages == [PdfPage("the cropped page")]


def test_every_balance_is_read_in_order():
    second = [line.replace("350.00", "400.00").replace("  500.00", "  550.00") for line in UOB]

    assert [(s.earned, s.balance) for s in _extract(UOB + second)] == [(350, 500), (400, 550)]


@pytest.mark.parametrize(
    ("lines", "config"),
    [(UOB, Uob.credit), (CITI, Citibank.credit), (HSBC_CURRENT, Hsbc.credit), (DBS, Dbs.credit)],
    ids=["uob", "citibank", "hsbc", "dbs"],
)
def test_points_that_do_not_add_up_are_dropped(lines, config):
    readings = {"1,200.00": "7,200.00", "12,000": "72,000", " 5,000": " 8,000", "TOTAL    ": "TOTAL   9"}
    misread = lines
    for right, wrong in readings.items():
        misread = [line.replace(right, wrong) for line in misread]

    assert _extract(misread, config) == []


def test_no_points_without_a_config_or_a_summary():
    assert _extract(UOB, Ocbc.credit) == []
    assert _extract(["   Login to view and redeem your UNI$."]) == []
