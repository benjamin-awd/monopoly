import re

import pytest

from monopoly.config import MultilineConfig
from monopoly.constants import Direction
from monopoly.statements import BaseStatement
from monopoly.statements.row import Row


def _row(lines: list[str]) -> Row:
    match = re.search(r"(?P<amount>79\.99)", lines[0])
    return Row(match=match, page_num=0, line_num=0, lines=lines)


@pytest.fixture(autouse=True)
def _multiline_direction(statement: BaseStatement, monkeypatch):
    monkeypatch.setattr(statement.config, "multiline_config", MultilineConfig(multiline_direction=True))


def test_multiline_direction_detected(statement: BaseStatement):
    row = _row(
        [
            "24.02.25  PAYMENT RECEIVED - THANK YOU            79.99",
            "                                                  CR",
        ],
    )

    assert statement.next_line_direction(row) is Direction.CREDIT


@pytest.mark.parametrize(
    "next_line",
    [
        "  CONTINUATION OF DESCRIPTION",
        "                                                  -50.00",
        "CR  AND THEN SOME MORE TEXT",
        "",
    ],
)
def test_next_line_that_is_not_a_bare_marker_is_ignored(statement: BaseStatement, next_line: str):
    """
    Only a line consisting solely of a marker sets the direction.

    Anything else is statement body; leaving it unset lets the amount's sign
    decide, which is what happened before the marker vocabulary was centralised.
    """
    row = _row(
        ["24.02.25  PAYMENT RECEIVED - THANK YOU            79.99", next_line],
    )

    assert statement.next_line_direction(row) is None
