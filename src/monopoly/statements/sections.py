"""Section lookup: which header each line of a statement falls under."""

from bisect import bisect_right
from collections.abc import Sequence
from operator import attrgetter
from typing import Protocol, TypeVar


class SectionHeader(Protocol):
    @property
    def position(self) -> tuple[int, int]: ...  # (page, line)


H = TypeVar("H", bound=SectionHeader)


def nearest_header(headers: Sequence[H], page_num: int, line_num: int) -> H | None:
    """Return the last of `headers` (in reading order) at or above a line, or None if it precedes them all."""
    idx = bisect_right(headers, (page_num, line_num), key=attrgetter("position"))
    return headers[idx - 1] if idx else None
