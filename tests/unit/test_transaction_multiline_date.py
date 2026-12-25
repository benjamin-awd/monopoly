import re

import pytest

from monopoly.config import EntryType, MultilineConfig, StatementConfig
from monopoly.pdf import PdfPage
from monopoly.statements.row import find_rows, read_dates


def dates(text: str, *, multiline_transaction_date: bool) -> list[str | None]:
    config = StatementConfig(
        multiline_config=MultilineConfig(multiline_transaction_date=multiline_transaction_date),
        transaction_pattern=re.compile(
            r"^(?P<transaction_date>\d{2} \w{3})?\s*(?P<description>[A-Z]+)\s+(?P<amount>[\d.]+)$"
        ),
        statement_date_pattern="foo",
        header_pattern="foo",
        statement_type=EntryType.CREDIT,
    )
    return read_dates(list(find_rows([PdfPage(text)], config)), config)


def test_a_date_is_carried_to_the_rows_below_until_a_new_one_appears():
    text = "24 FEB SHOP 150.00\nCAFE 200.00\n25 FEB SHOP 150.00\nCAFE 120.00"

    assert dates(text, multiline_transaction_date=True) == ["24 FEB", "24 FEB", "25 FEB", "25 FEB"]


def test_a_missing_date_stays_missing_when_carrying_is_off():
    assert dates("24 FEB SHOP 100.00\nCAFE 50.00", multiline_transaction_date=False) == ["24 FEB", None]


@pytest.mark.parametrize("enabled", [True, False])
def test_first_row_without_a_date_has_nothing_to_carry(enabled):
    """A statement may open on a continuation line with no date of its own."""
    assert dates("CAFE 3.20", multiline_transaction_date=enabled) == [None]
