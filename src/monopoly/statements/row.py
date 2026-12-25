"""Transaction rows: the lines of a statement that match its transaction pattern."""

import logging
import re
from collections.abc import Iterator
from dataclasses import dataclass

from monopoly.config import StatementConfig
from monopoly.constants import Columns
from monopoly.pdf import PdfPage
from monopoly.statements.line_repair import repair_lines

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class Row:
    """A matched line and where it sits, so each field can be read from it or the lines around it."""

    match: re.Match[str]
    page_num: int
    line_num: int
    lines: list[str]  # every line of the page, after repairs

    def get(self, group: str) -> str | None:
        """Return the text of a named group, or None if the pattern has no such group or it didn't take part."""
        return self.match.groupdict().get(group)

    @property
    def line(self) -> str:
        return self.lines[self.line_num]

    @property
    def is_last_on_page(self) -> bool:
        return self.line_num >= len(self.lines) - 1


def find_rows(pages: list[PdfPage], config: StatementConfig) -> Iterator[Row]:
    """Yield each transaction row in reading order, leaving out amounts at or past `transaction_bound`."""
    pattern = config.transaction_pattern
    for page_num, page in enumerate(pages):
        lines = repair_lines(page.lines, pattern, config.multiline_config)
        for line_num, line in enumerate(lines):
            if not (match := pattern.search(line)):
                continue
            if config.transaction_bound and match.start(Columns.AMOUNT) >= config.transaction_bound:
                logger.debug("Transaction exists beyond boundary, ignoring")
                continue
            yield Row(match, page_num, line_num, lines)


def read_dates(rows: list[Row], config: StatementConfig) -> list[str | None]:
    """
    Return each row's transaction date.

    With `multiline_transaction_date`, a date is printed once for several rows, so a row
    without one takes the date of the row before it, across pages too.
    """
    dates = [row.get("transaction_date") for row in rows]
    if not config.multiline_config.multiline_transaction_date:
        return dates

    carried: list[str | None] = []
    previous = None
    for date in dates:
        previous = date or previous
        carried.append(previous)
    return carried
