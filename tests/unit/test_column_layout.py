import re

import pytest

from monopoly.config import DateOrder, MultilineConfig, StatementConfig
from monopoly.constants import Direction, EntryType
from monopoly.pdf import PdfPage
from monopoly.statements import CreditStatement, DebitStatement
from monopoly.statements.column_layout import ColumnLayout
from monopoly.statements.transaction import RawTransaction

LAYOUT = ColumnLayout(withdrawal=40, deposit=55)


@pytest.mark.parametrize("end_pos", [38, 40, 42, 47])
def test_amount_nearer_the_withdrawal_column_is_a_debit(end_pos):
    assert LAYOUT.classify(end_pos) is Direction.DEBIT


@pytest.mark.parametrize("end_pos", [48, 53, 55, 60])
def test_amount_nearer_the_deposit_column_is_a_credit(end_pos):
    assert LAYOUT.classify(end_pos) is Direction.CREDIT


def test_equidistant_amount_resolves_to_debit():
    """
    The tie-break must stay on debit.

    `get_debit_direction` returned CREDIT only when the withdrawal distance was
    strictly greater, so an exactly-equidistant amount has always been read as
    a withdrawal. Pinned here so the boundary cannot drift silently.
    """
    midpoint = (LAYOUT.withdrawal + LAYOUT.deposit) // 2
    assert LAYOUT.classify(midpoint) is Direction.DEBIT


def test_layout_at_column_zero_is_usable():
    """A column starting at position 0 is a real layout, not a missing one."""
    layout = ColumnLayout(withdrawal=0, deposit=20)
    assert layout.classify(0) is Direction.DEBIT
    assert layout.classify(20) is Direction.CREDIT


def test_layout_is_frozen():
    with pytest.raises(Exception, match=r"frozen|immutable|cannot assign"):
        LAYOUT.withdrawal = 99


def test_missing_header_on_page_yields_no_layout():
    """
    A column the page does not contain must not become position -1.

    `get_header_pos` returned `-1` when the header line was absent from a given
    page, and `-1` is truthy — so `get_withdrawal_pos`'s walrus returned it and
    the old `withdrawal_pos and deposit_pos` gate accepted it. Every
    transaction on such a page was then classified against (-1, -1), whose
    distances are equal, forcing DEBIT regardless of the real column.
    """
    config = StatementConfig(
        statement_type=EntryType.DEBIT,
        header_pattern=re.compile(r"(WITHDRAWAL.*DEPOSIT.*BALANCE)"),
        transaction_pattern=re.compile("foo"),
        statement_date_pattern=re.compile(""),
        transaction_date_order=DateOrder("DMY"),
    )
    # `header` was found on some other page; this page does not repeat it
    page = PdfPage("15 OCT   bill payment             322.07\n")
    statement = DebitStatement([page], "bank", config, "date description withdrawal deposit balance")

    assert statement.get_header_pos("withdrawal", 0) is None
    assert statement.get_withdrawal_pos(0) is None
    assert statement.get_deposit_pos(0) is None
    assert statement.column_layouts[0] is None


def test_amount_also_in_description_is_placed_by_its_own_column():
    header = "DATE     DESCRIPTION                  WITHDRAWAL       DEPOSIT"
    config = StatementConfig(
        statement_type=EntryType.DEBIT,
        header_pattern=re.compile(r"(WITHDRAWAL.*DEPOSIT)"),
        transaction_pattern=re.compile(
            r"(?P<transaction_date>\d{2} \w{3})\s+(?P<description>.*?)\s+(?P<amount>\d+\.\d{2})$"
        ),
        statement_date_pattern=re.compile(""),
        transaction_date_order=DateOrder("DMY"),
    )
    page = PdfPage(f"{header}\n15 OCT   REFUND 50.00                                   50.00\n")
    statement = DebitStatement([page], "bank", config, header.lower())

    assert statement.transactions[0].direction is Direction.CREDIT


def test_credit_statement_reads_paid_in_and_paid_out_columns_per_page():
    header = "Posting date   Description            Paid in   Paid out"
    wide_header = "Posting date   Description                      Paid in         Paid out"
    config = StatementConfig(
        statement_type=EntryType.CREDIT,
        header_pattern=re.compile(r"(Posting date.*Paid in\s+Paid out)"),
        transaction_pattern=re.compile(
            r"(?P<transaction_date>\d{2} \w{3})\s+(?P<description>.*?)\s+£(?P<amount>\d+\.\d{2})$"
        ),
        statement_date_pattern=re.compile(""),
    )
    # the wide page's "Paid in" ends where the narrow page's "Paid out" does
    pages = [
        PdfPage(f"{header}\n{'15 OCT         refund'.ljust(38)}£50.00\n{'16 OCT         shop'.ljust(49)}£20.00\n"),
        PdfPage(f"{wide_header}\n{'17 OCT         refund'.ljust(49)}£50.00\n{'18 OCT         shop'.ljust(66)}£20.00\n"),
    ]
    statement = CreditStatement(pages, "bank", config, header.lower())

    assert [t.amount for t in statement.transactions] == [50.0, -20.0, 50.0, -20.0]


def test_debit_statement_reads_paid_in_and_paid_out_columns():
    header = "Date     Description            Paid in   Paid out"
    config = StatementConfig(
        statement_type=EntryType.DEBIT,
        header_pattern=re.compile(r"(Date.*Paid in\s+Paid out)"),
        transaction_pattern=re.compile(
            r"(?P<transaction_date>\d{2} \w{3})\s+(?P<description>.*?)\s+(?P<amount>\d+\.\d{2})$"
        ),
        statement_date_pattern=re.compile(""),
    )
    page = PdfPage(f"{header}\n{'15 OCT   salary'.ljust(33)}50.00\n{'16 OCT   shop'.ljust(44)}20.00\n")
    statement = DebitStatement([page], "bank", config, header.lower())

    assert [t.amount for t in statement.transactions] == [50.0, -20.0]


def test_previous_balance_works_alongside_paid_in_and_paid_out_columns():
    header = "Date     Description            Paid in   Paid out"
    config = StatementConfig(
        statement_type=EntryType.CREDIT,
        header_pattern=re.compile(r"(Date.*Paid in\s+Paid out)"),
        prev_balance_pattern=re.compile(r"(?P<description>PREVIOUS BALANCE)\s+(?P<amount>\d+\.\d{2})"),
        transaction_pattern=re.compile(
            r"(?P<transaction_date>\d{2} \w{3})\s+(?P<description>.*?)\s+(?P<amount>\d+\.\d{2})$"
        ),
        statement_date_pattern=re.compile(""),
    )
    page = PdfPage(f"{header}\nPREVIOUS BALANCE                 80.00\n{'16 OCT   shop'.ljust(44)}20.00\n")
    statement = CreditStatement([page], "bank", config, header.lower())

    assert [t.amount for t in statement.transactions] == [-80.0, -20.0]


@pytest.mark.parametrize(
    ("statement_cls", "entry_type"), [(CreditStatement, EntryType.CREDIT), (DebitStatement, EntryType.DEBIT)]
)
def test_multiline_direction_keeps_the_column_direction_without_a_marker(statement_cls, entry_type):
    header = "Date     Description            Paid in   Paid out"
    config = StatementConfig(
        statement_type=entry_type,
        header_pattern=re.compile(r"(Date.*Paid in\s+Paid out)"),
        transaction_pattern=re.compile(
            r"(?P<transaction_date>\d{2} \w{3})\s+(?P<description>.*?)\s+(?P<amount>\d+\.\d{2})$"
        ),
        statement_date_pattern=re.compile(""),
        multiline_config=MultilineConfig(multiline_direction=True),
    )
    rows = [
        "15 OCT   refund".ljust(33) + "50.00",
        "16 OCT   shop".ljust(44) + "20.00",
        # a marker on the next line still wins over the column
        "17 OCT   reversal".ljust(44) + "30.00",
        "CR",
    ]
    page = PdfPage("\n".join([header, *rows]))
    statement = statement_cls([page], "bank", config, header.lower())

    assert [t.amount for t in statement.transactions] == [50.0, -20.0, 30.0]


def test_debit_row_without_a_marker_or_match_is_an_error(debit_statement: DebitStatement):
    raw = RawTransaction(description="shop", amount="20.00", transaction_date="16 OCT")

    with pytest.raises(ValueError, match="match is required"):
        debit_statement.pre_process_match(raw)
