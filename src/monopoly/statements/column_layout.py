"""The withdrawal/deposit column geometry of a statement page."""

import re
from collections.abc import Iterable
from dataclasses import dataclass

from monopoly.constants import Direction


@dataclass(frozen=True)
class ColumnLayout:
    """
    Character positions of the withdrawal and deposit columns on one page.

    The two positions are only ever useful together — classifying an amount
    needs both — so they are held as one value. A layout cannot be constructed
    with only one column found, which removes the "withdrawal but no deposit"
    state the caller would otherwise have to consider.
    """

    withdrawal: int
    deposit: int

    @classmethod
    def find(
        cls,
        lines: Iterable[str],
        header_pattern: re.Pattern[str],
        withdrawal_names: tuple[str, ...],
        deposit_names: tuple[str, ...],
    ) -> "ColumnLayout | None":
        """Find both columns in a page's header line, or return None if either is missing."""
        for line in filter(header_pattern.search, lines):
            withdrawal = _heading_end(line, withdrawal_names)
            deposit = _heading_end(line, deposit_names)
            if withdrawal is not None and deposit is not None:
                return cls(withdrawal, deposit)
        return None

    def classify(self, amount_end_pos: int) -> Direction:
        """
        Decide which column an amount sits under.

        Amounts are right-aligned beneath their column heading, so the amount's
        final character is compared against each heading's end position and the
        nearer column wins.

        e.g. with WITHDRAWAL ending at 40 and DEPOSIT at 55:
        ```
        DATE     DESCRIPTION          WITHDRAWAL         DEPOSIT
        15 OCT   bill payment             322.07
        16 OCT   item                                     123.12
        ```
        """
        to_withdrawal = abs(amount_end_pos - self.withdrawal)
        to_deposit = abs(amount_end_pos - self.deposit)
        return Direction.CREDIT if to_withdrawal > to_deposit else Direction.DEBIT


def _heading_end(header: str, names: tuple[str, ...]) -> int | None:
    """Return where the first of `names` found in a header line ends, e.g. after the ")" of "WITHDRAWAL($)"."""
    for name in names:
        if match := re.search(rf"{name}[\w()$]*", header, re.IGNORECASE):
            return match.end()
    return None
