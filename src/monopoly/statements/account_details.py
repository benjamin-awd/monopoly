"""What a statement says of each card or account on it: its name, and what is owed on it."""

import re
from dataclasses import dataclass

from monopoly.config import StatementConfig
from monopoly.constants import Direction
from monopoly.pdf import PdfPage
from monopoly.statements.account_resolver import AccountResolver, extract_last4
from monopoly.statements.transaction import strip_non_numeric


@dataclass
class AccountDetails:
    """
    One card or account on a statement.

    - `account` is its last 4 digits, as stamped onto its transactions.
    - `name` is the product name as printed, e.g. "UOB ONE CARD".
    - `amount_due` is what is owed on that card alone, where the bank prints it.
    """

    account: str
    name: str | None = None
    amount_due: float | None = None


class AccountDetailsExtractor:
    """
    Collect an `AccountDetails` per account from `config.account_details_patterns`.

    Each pattern is searched over a whole page, so it can span lines, and fills in
    whatever is still missing. One without an `account` group speaks for the
    statement's only account, and is ignored where there are several.
    """

    def __init__(self, pages: list[PdfPage], config: StatementConfig, resolver: AccountResolver):
        self.pages = pages
        self.patterns = config.account_details_patterns
        self.found = {header.last4: AccountDetails(header.last4) for header in resolver.headers}

    def extract(self) -> list[AccountDetails]:
        for pattern in self.patterns:
            for page in self.pages:
                for match in pattern.finditer(page.raw_text):
                    self._add(match)
        return list(self.found.values())

    def _add(self, match: re.Match) -> None:
        groups = match.groupdict()
        if "account" in groups:
            details = self.found.get(extract_last4(groups["account"]) or "")
        else:
            details = next(iter(self.found.values())) if len(self.found) == 1 else None
        if details is None:
            return
        if details.name is None and (name := groups.get("name")):
            details.name = " ".join(name.split())
        if details.amount_due is None and (amount := groups.get("amount")):
            value = float(strip_non_numeric(amount))
            is_credit = Direction.parse(groups.get("direction"), minus=Direction.CREDIT) is Direction.CREDIT
            details.amount_due = -value if is_credit else value
