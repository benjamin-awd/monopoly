from datetime import datetime
from pathlib import Path
from typing import ClassVar, Protocol

from monopoly.statements.account_details import AccountDetails
from monopoly.statements.transaction import Transaction


class ParsedStatement(Protocol):
    """What printing or saving needs from a statement, whichever parser read it."""

    columns: ClassVar[list[str]]

    @property
    def bank_name(self) -> str: ...
    @property
    def statement_type(self) -> str: ...
    @property
    def statement_date(self) -> datetime: ...
    @property
    def period_start(self) -> datetime | None: ...
    @property
    def accounts(self) -> list[AccountDetails]: ...
    @property
    def transactions(self) -> list[Transaction]: ...
    @property
    def file_path(self) -> Path | None: ...
    @property
    def has_safety_check(self) -> bool: ...
