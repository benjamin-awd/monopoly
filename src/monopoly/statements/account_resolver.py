"""Account resolution: which account/card each line of a statement belongs to."""

import re
from typing import NamedTuple

from monopoly.config import StatementConfig
from monopoly.pdf import PdfPage, search_lines
from monopoly.statements.sections import nearest_header

ACCOUNT_LAST_N = 4  # number of trailing account/card digits stamped onto transactions


def extract_last4(account_token: str | None) -> str | None:
    """
    Derive the last 4 digits from a matched account/card number token.

    Masked tokens are fine because only trailing digits matter:
    "4000 00XX XXXX 2031" -> "2031", "098-7-654321" -> "4321". Returns None when
    fewer than 4 digits are present (nothing meaningful to stamp).
    """
    if account_token is None:
        return None
    digits = re.sub(r"\D", "", account_token)
    return digits[-ACCOUNT_LAST_N:] if len(digits) >= ACCOUNT_LAST_N else None


class AccountHeader(NamedTuple):
    """An account/card header line: where it is, and the last 4 digits it opens a section for."""

    position: tuple[int, int]  # (page, line)
    last4: str


class AccountResolver:
    """
    Resolves each line's account from `config.account_pattern` matches.

    Each match opens a section; a line takes the nearest header at or above it,
    or the first account if it precedes them all.
    """

    def __init__(self, pages: list[PdfPage], config: StatementConfig):
        self.headers: list[AccountHeader] = []  # in reading order
        for page_num, line_num, match in search_lines(pages, config.account_pattern):
            if last4 := extract_last4(match["account"]):
                self.headers.append(AccountHeader((page_num, line_num), last4))

    @property
    def first(self) -> str | None:
        """The statement's first account, or None if not configured/found."""
        return self.headers[0].last4 if self.headers else None

    def at(self, page_num: int, line_num: int) -> str | None:
        """Return the account of the section a line is in."""
        header = nearest_header(self.headers, page_num, line_num)
        return header.last4 if header else self.first
