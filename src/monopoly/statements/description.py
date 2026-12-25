"""Read a row's description, including the parts printed on the lines around it."""

import re

from monopoly.config import StatementConfig
from monopoly.constants import Columns, SharedPatterns
from monopoly.statements.row import Row

MIN_BREAK_GAP = 20  # Minimum gap between words and numbers to trigger break
WORDS_PATTERN = re.compile(r"\s[A-Za-z]+")
NUMBERS_PATTERN = re.compile(SharedPatterns.AMOUNT)


def read_description(row: Row, config: StatementConfig) -> str:
    """Return the row's description, joined with the lines it wraps over if the bank has that turned on."""
    description = row.match[Columns.DESCRIPTION]
    multiline = config.multiline_config
    # a row on the last line of a page is left as it is, previous line included
    if not multiline.multiline_descriptions or row.is_last_on_page:
        return description

    pattern = config.transaction_pattern
    position = row.line.find(description)
    parts = [description]

    if multiline.include_prev_margin and row.line_num > 0:
        previous = row.lines[row.line_num - 1].strip()
        # the margin is measured from the start of the line, not from the previous line's own indent
        if previous and not pattern.search(previous) and position <= multiline.include_prev_margin:
            parts.insert(0, previous)

    for line in row.lines[row.line_num + 1 :]:
        if not _continues(line, position, multiline.description_margin, pattern):
            break
        parts.append(line.strip())

    return " ".join(parts)


def _continues(line: str, position: int, margin: int, pattern: re.Pattern[str]) -> bool:
    """Report whether a line carries on a description that starts at `position`."""
    if not line.strip() or pattern.search(line):
        return False

    indent = len(line) - len(line.lstrip())
    if abs(position - indent) > (margin or 0):
        return False

    return not _looks_like_footer(line)


def _looks_like_footer(line: str) -> bool:
    """Report whether a line has words followed, after a wide gap, by a number."""
    words = WORDS_PATTERN.search(line)
    number = NUMBERS_PATTERN.search(line)
    return bool(words and number and number.start() - words.end() > MIN_BREAK_GAP)
