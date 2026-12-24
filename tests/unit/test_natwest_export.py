"""NatWest "Transactions" export: cases the fixture doesn't cover."""

import pytest

from monopoly.banks import NatWest
from monopoly.pdf import PdfParser
from monopoly.pipeline import Pipeline

HEADER = "Posting date   Type           Description                    Paid in   Paid out"
PAID_IN, PAID_OUT = HEADER.index("Paid in") + len("Paid in"), len(HEADER)


def row(kind: str, description: str, amount: str, column: int) -> str:
    return f"{'14 Jan 2026':<15}{kind:<15}{description}".ljust(column - len(amount)) + amount


def parse(*rows: str):
    page = "\n".join(["Showing: 16 Jan 2025 to 15 Jan 2026, All Transactions", HEADER, *rows])
    return Pipeline(PdfParser.from_pages(NatWest, [page])).extract().transactions


@pytest.mark.parametrize("kind", ["PURCHASE", "PAYMENT", "FEES", "CASH ADVANCE"])
@pytest.mark.parametrize(("column", "amount"), [(PAID_IN, 12.5), (PAID_OUT, -12.5)])
def test_column_sets_the_direction_for_every_type(kind, column, amount):
    (transaction,) = parse(row(kind, "EXAMPLE SHOP", "£12.50", column))
    assert (transaction.description, transaction.amount) == ("EXAMPLE SHOP", amount)


@pytest.mark.parametrize("description", ["EXAMPLE PAYMENT -", "EXAMPLE 10.00 GIFT", "12 Feb 2026 EXAMPLE", "A"])
def test_description_is_kept_whole(description):
    (transaction,) = parse(row("PURCHASE", description, "£1,234.56", PAID_OUT))
    assert (transaction.description, transaction.amount) == (description, -1234.56)


def test_identical_rows_are_all_kept():
    assert len(parse(*[row("PURCHASE", "EXAMPLE CAFE", "£3.40", PAID_OUT)] * 3)) == 3


def test_other_lines_are_ignored():
    transactions = parse(
        row("PURCHASE", "EXAMPLE CAFE", "£3.40", PAID_OUT),
        "",
        "                    Page 1 of 1",
        "Downloaded on 16 January 2026. Fees start at £12.00",
    )
    assert [t.amount for t in transactions] == [-3.4]
