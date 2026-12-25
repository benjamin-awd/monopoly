"""Pin how rows become transactions, through `get_transactions` only."""

import re

import pytest

from monopoly.config import MultilineConfig, StatementConfig
from monopoly.constants import Direction, EntryType
from monopoly.pdf import PdfPage
from monopoly.statements import BaseStatement, CreditStatement, DebitStatement

ROW_PATTERN = re.compile(
    r"^(?P<transaction_date>\d\d/\d\d)?\s+(?P<description>[A-Z][A-Z ]*?)\s{2,}"
    r"(?P<amount>-?\d+\.\d\d)\s*(?P<direction>CR|DR|DB|-)?$"
)
SHOP = "01/02     SHOP      10.00"  # the description starts at position 10
CAFE = "02/02     CAFE      20.00"


def extract(
    *pages: list[str],
    statement_cls: type[BaseStatement] = CreditStatement,
    multiline: MultilineConfig | None = None,
    **config,
):
    statement_config = StatementConfig(
        statement_type=EntryType.CREDIT,
        transaction_pattern=ROW_PATTERN,
        statement_date_pattern="foo",
        header_pattern="foo",
        multiline_config=multiline or MultilineConfig(),
        **config,
    )
    statement = statement_cls([PdfPage("\n".join(lines)) for lines in pages], "example", statement_config, "foo")
    return statement.get_transactions()


def descriptions(*pages: list[str], **options) -> list[str]:
    return [t.description for t in extract(*pages, **options)]


@pytest.mark.parametrize(
    ("margin", "expected"),
    [(None, "SHOP"), (9, "SHOP"), (10, "ONLINE SHOP"), (99, "ONLINE SHOP")],
)
def test_previous_line_margin_is_measured_from_the_line_start(margin, expected):
    """The margin limits how far in the description starts; the previous line's own indent is not considered."""
    lines = [" " * 60 + "ONLINE", SHOP, ""]

    assert descriptions(lines, multiline=MultilineConfig(True, include_prev_margin=margin)) == [expected]


@pytest.mark.parametrize(("previous", "expected"), [("", ["SHOP"]), (CAFE, ["CAFE", "SHOP"])])
def test_neighbour_that_is_blank_or_a_row_is_not_joined(previous, expected):
    lines = [previous, SHOP, ""]

    assert descriptions(lines, multiline=MultilineConfig(True, include_prev_margin=99)) == expected


def test_row_on_the_last_line_of_a_page_ignores_its_neighbours():
    multiline = MultilineConfig(True, include_prev_margin=99)

    assert descriptions(["          ONLINE", SHOP], ["          NEXT PAGE", ""], multiline=multiline) == ["SHOP"]


def test_line_between_two_rows_can_join_both():
    lines = [SHOP, "          ONLINE", CAFE, ""]

    assert descriptions(lines, multiline=MultilineConfig(True, include_prev_margin=99)) == [
        "SHOP ONLINE",
        "ONLINE CAFE",
    ]


def test_description_stops_at_the_margin():
    multiline = MultilineConfig(True, description_margin=3)

    assert descriptions([SHOP, "             NEAR", "              FAR"], multiline=multiline) == ["SHOP NEAR"]


@pytest.mark.parametrize(("statement_cls", "minus"), [(CreditStatement, 10.0), (DebitStatement, -10.0)])
def test_printed_markers(statement_cls, minus):
    lines = [f"{SHOP} {marker}".rstrip() for marker in ("CR", "DR", "DB", "-")]

    assert [t.amount for t in extract(lines, statement_cls=statement_cls)] == [10.0, -10.0, -10.0, minus]


@pytest.mark.parametrize(
    ("statement_cls", "direction"), [(CreditStatement, Direction.DEBIT), (DebitStatement, Direction.CREDIT)]
)
def test_direction_when_nothing_on_the_page_gives_one(statement_cls, direction):
    assert [t.direction for t in extract([SHOP], statement_cls=statement_cls)] == [direction]


def test_next_line_marker_overrides_a_printed_one():
    lines = [f"{SHOP} DR", "                        CR", f"{CAFE} DR", ""]
    transactions = extract(lines, multiline=MultilineConfig(multiline_direction=True))

    assert [t.amount for t in transactions] == [10.0, -20.0]


def test_auto_direction_off_keeps_the_printed_sign():
    lines = [SHOP, "02/02     REFUND      -20.00"]
    transactions = extract(lines, transaction_auto_direction=False)

    assert [(t.amount, t.direction) for t in transactions] == [(10.0, Direction.CREDIT), (-20.0, Direction.DEBIT)]


def test_previous_balance_is_signed_even_with_auto_direction_off():
    balance = re.compile(r"(?P<description>PREVIOUS BALANCE)\s+(?P<amount>\d+\.\d\d)")
    lines = ["PREVIOUS BALANCE 5.00", SHOP]
    transactions = extract(lines, transaction_auto_direction=False, prev_balance_pattern=balance)

    assert [t.amount for t in transactions] == [-5.0, 10.0]


def test_previous_balances_come_first_last_one_leading():
    """They take the first row's date, their own section's account, and the config's currency."""
    pages = [
        ["CARD 0001", "USD", "PREVIOUS BALANCE 5.00", SHOP],
        ["CARD 0002", "PREVIOUS BALANCE 6.00", CAFE],
    ]
    transactions = extract(
        *pages,
        currency="SGD",
        currency_pattern=r"^(?P<currency>USD)$",
        account_pattern=r"CARD (?P<account>\d{4})",
        prev_balance_pattern=r"(?P<description>PREVIOUS BALANCE)\s+(?P<amount>\d+\.\d\d)",
    )

    assert [t.kind.is_balance for t in transactions] == [True, True, False, False]
    assert [(t.description, t.amount, t.date, t.account, t.currency) for t in transactions] == [
        ("PREVIOUS BALANCE", -6.0, "01/02", "0002", "SGD"),
        ("PREVIOUS BALANCE", -5.0, "01/02", "0001", "SGD"),
        ("SHOP", -10.0, "01/02", "0001", "USD"),
        ("CAFE", -20.0, "02/02", "0002", "USD"),
    ]


def test_previous_balance_keeps_a_balance_its_pattern_captures():
    """The balance is part of the generated filename's hash."""
    balance = r"(?P<description>PREVIOUS BALANCE)\s+(?P<amount>\d+\.\d\d)\s+(?P<balance>\d+\.\d\d)"

    assert extract(["PREVIOUS BALANCE 5.00 7.00", SHOP], prev_balance_pattern=balance)[0].balance == 7.0


def test_dates_carry_forward_across_pages():
    undated = "          CAFE      20.00"
    pages = [[SHOP, undated], [undated, "03/02     SHOP      10.00", undated]]
    transactions = extract(*pages, multiline=MultilineConfig(multiline_transaction_date=True))

    assert [t.date for t in transactions] == ["01/02", "01/02", "01/02", "03/02", "03/02"]


@pytest.mark.parametrize("enabled", [True, False])
def test_first_row_without_a_date_is_an_error(enabled):
    """Nothing to carry forward: a validation error (a ValueError), not a crash or a made-up date."""
    with pytest.raises(ValueError, match="transaction_date"):
        extract(["          CAFE      20.00", SHOP], multiline=MultilineConfig(multiline_transaction_date=enabled))


def test_undated_row_is_an_error_when_dates_are_not_carried():
    with pytest.raises(ValueError, match="transaction_date"):
        extract([SHOP, "          CAFE      20.00"])
