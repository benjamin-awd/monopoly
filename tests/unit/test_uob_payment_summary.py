"""UOB prints its payment summary in two wordings; both must be read.

Synthetic lines laid out like page 1 of each statement version (amounts, dates
and card numbers are made up).
"""

from datetime import date
from unittest.mock import Mock

import pytest

from monopoly.banks import Uob
from monopoly.pdf import PdfPage
from monopoly.statements import PaymentSummary
from monopoly.statements.payment_summary import PaymentSummaryExtractor

PAD = " " * 100

OLDER = [
    f"      SINGAPORE 123456{PAD}Payment Summary",
    f"{PAD}Total Amount Due                                 SGD 986.47",
    f"{PAD}Minimum Payment Due                               SGD 50.00",
    f"{PAD}Payment Due Date                              02 SEP 2024",
]

# Current wording, single card.
CURRENT = [
    f"SINGAPORE 123456{PAD}Payment Summary",
    f"{PAD}Amount to Pay                                 SGD 1,270.52",
    f"{PAD}Minimum Payment                                  SGD 50.00",
    f"Credit Card(s) Statement{PAD}Due Date                             14 DEC 2026",
]

# Current wording, two cards on one statement: the summary block is the
# combined total, and the per-card rows below it must not be picked up.
CURRENT_TWO_CARDS = [
    f"SINGAPORE 123456{PAD}Payment Summary",
    f"{PAD}Amount to Pay                                 SGD 2,084.97",
    f"{PAD}Minimum Payment                                  SGD 100.00",
    f"Credit Card(s) Statement{PAD}Due Date                             04 JAN 2027",
    "Summary",
    "Card Name                        Card Number                Name on Card            Amount to       Minimum",
    "VISA SIGNATURE                   1111-2222-3333-4444        JOHN DOE                 1,193.36         50.00",
    "PREFERRED VISA                   5555-6666-7777-8888        JOHN DOE                   891.61         50.00",
]


def _extract(lines: list[str]) -> PaymentSummary:
    page = Mock(spec=PdfPage)
    page.lines = lines
    return PaymentSummaryExtractor([page], Uob.credit).extract()


@pytest.mark.parametrize(
    ("lines", "expected"),
    [
        (OLDER, PaymentSummary(date(2024, 9, 2), 986.47, 50.00)),
        (CURRENT, PaymentSummary(date(2026, 12, 14), 1270.52, 50.00)),
        (CURRENT_TWO_CARDS, PaymentSummary(date(2027, 1, 4), 2084.97, 100.00)),
    ],
    ids=["older", "current", "current-two-cards"],
)
def test_uob_payment_summary_wordings(lines, expected):
    assert _extract(lines) == expected


def test_uob_amount_to_pay_in_prose_is_not_a_total():
    """The terms page mentions "Amount to Pay" with no SGD figure after it."""
    lines = ['(please see "General Information" for charges). If payment for Amount to Pay is not made in full']

    assert _extract(lines).total_amount_due is None
