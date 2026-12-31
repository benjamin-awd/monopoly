import logging
from dataclasses import dataclass
from datetime import date
from re import Pattern

from dateparser import parse

from monopoly.config import StatementConfig
from monopoly.pdf import PdfPage
from monopoly.statements.transaction import strip_non_numeric

logger = logging.getLogger(__name__)


@dataclass
class PointsSummary:
    """
    The rewards points printed on a credit statement, in the bank's own points.

    They cover the statement, not one card: a bank may pool the points of several.

    - `program` is what the bank calls its points, e.g. "UNI$".
    - A movement is None where the bank does not print it, or adds it to another:
    `earned` may include `bonus` and `adjusted`, and `redeemed` may include `expired`.
    - `redeemed` and `expired` are positive, and come off the balance.
    - `adjusted` is signed.
    - `expiring` is how many of `balance` lapse on `expiry_date`, the next expiry.
    """

    program: str
    previous: float
    earned: float
    balance: float
    bonus: float | None = None
    redeemed: float | None = None
    adjusted: float | None = None
    expired: float | None = None
    expiring: float | None = None
    expiry_date: date | None = None

    @property
    def reconciles(self) -> bool:
        """Whether the movements explain the balance."""
        gained = self.earned + (self.bonus or 0) + (self.adjusted or 0)
        lost = (self.redeemed or 0) + (self.expired or 0)
        return round(self.previous + gained - lost - self.balance, 2) == 0


class PointsSummaryExtractor:
    """Extract each `PointsSummary` from a credit statement's pages, see `PointsSummaryConfig`."""

    def __init__(self, pages: list[PdfPage], config: StatementConfig):
        self.pages = pages
        self.config = config.points_summary_config
        self.date_order = config.statement_date_order

    def extract(self) -> list[PointsSummary]:
        """Return the summaries in the order printed, without any whose figures don't add up."""
        if not self.config:
            return []
        summaries = []
        for figures in self._read(self.config.pattern):
            summary = self._build(self.config.program, figures)
            if summary and summary.reconciles:
                summaries.append(summary)
            else:
                logger.warning("Ignoring a points summary that does not add up")
        return summaries

    def _read(self, pattern: Pattern[str]) -> list[dict[str, str]]:
        """Gather the figures of each summary, which `previous` starts and later matches fill in."""
        summaries: list[dict[str, str]] = []
        for page in self.pages:
            for match in pattern.finditer(page.full_text):
                figures = {name: text for name, text in match.groupdict().items() if text is not None}
                if "previous" in figures:
                    summaries.append(figures)
                elif summaries:
                    summaries[-1] = figures | summaries[-1]
        return summaries

    def _build(self, program: str, figures: dict[str, str]) -> PointsSummary | None:
        if not {"earned", "balance"} <= figures.keys():
            return None
        expiry = figures.pop("expiry_date", None)
        # points that expire in a month, "Mar 28", last until its end
        settings = self.date_order.settings | {"PREFER_DAY_OF_MONTH": "last"}
        parsed = parse(expiry, date_formats=["%b %y"], settings=settings) if expiry else None
        return PointsSummary(
            program=program,
            expiry_date=parsed.date() if parsed else None,
            **{name: float(strip_non_numeric(text)) for name, text in figures.items()},
        )
