import csv
import json
import logging
from functools import cached_property
from pathlib import Path

from pydantic import SecretStr

from monopoly.constants import Columns
from monopoly.handler import select_statement
from monopoly.pdf import PdfParser
from monopoly.serialize import statement_to_dict
from monopoly.statements import BaseStatement, NoTransactionsFoundError, ParsedStatement, Transaction
from monopoly.statements.date_transformer import DateTransformer
from monopoly.write import generate_name

logger = logging.getLogger(__name__)


class Pipeline:
    """Handles extract, transform and load (ETL) logic for bank statements."""

    def __init__(
        self,
        parser: PdfParser,
        passwords: list[SecretStr] | None = None,
    ):
        self.parser = parser
        self.passwords = passwords

    @cached_property
    def statement(self) -> BaseStatement:
        # Built lazily so parse errors come from extract(), not Pipeline(), letting callers catch them and fall back.
        logger.debug("Selecting statement for bank: %s", self.parser.bank.__name__)
        return select_statement(self.parser)

    def extract(self, *_, safety_check=True) -> BaseStatement:
        """
        Extract transactions from the statement.

        Perform a safety check to make sure that total transactions add up.
        """
        statement = self.statement

        if not statement.transactions:
            msg = "No transactions found - statement extraction failed"
            raise NoTransactionsFoundError(msg)

        logger.debug("%s transactions found", len(statement.transactions))

        if not statement.statement_date:
            msg = "No statement date found"
            raise ValueError(msg)

        if safety_check and statement.config.safety_check:
            statement.perform_safety_check()

        return statement

    @staticmethod
    def transform(statement: BaseStatement) -> list[Transaction]:
        """Normalise every transaction date to ISO 8601."""
        logger.debug("Transforming dates to ISO 8601")
        transformer = DateTransformer(statement.config, statement.statement_date)

        for tx in statement.transactions:
            tx.date = transformer.to_iso8601(tx.date)
            # posting_date shares the transaction date format; normalize it too so
            # both dates in the JSON output are ISO 8601.
            if tx.posting_date:
                tx.posting_date = transformer.to_iso8601(tx.posting_date)

        return statement.transactions

    @staticmethod
    def load(
        transactions: list[Transaction],
        statement: ParsedStatement,
        output_directory: Path | str,
        *,
        preserve_filename: bool,
        format_type: str = "csv",
    ):
        # guard direct library callers; the CLI already restricts this via click.Choice
        if format_type not in ("csv", "json"):
            msg = f"Unsupported output format: {format_type!r} (expected 'csv' or 'json')"
            raise ValueError(msg)

        output_directory = Path(output_directory)

        if preserve_filename and statement.file_path:
            stem = Path(statement.file_path).stem
        else:
            stem = Path(
                generate_name(
                    statement=statement,
                    format_type="file",
                    bank_name=statement.bank_name,
                    statement_type=statement.statement_type,
                    statement_date=statement.statement_date,
                )
            ).stem

        # generate_name (and the preserve branch) yield a .csv stem; the extension
        # follows the requested output format.
        output_path = output_directory / f"{stem}.{format_type}"
        logger.debug("Writing %s to file path: %s", format_type, output_path)

        if format_type == "json":
            Pipeline._write_json(output_path, statement, transactions)
        else:
            Pipeline._write_csv(output_path, statement, transactions)

        return output_path

    @staticmethod
    def _write_csv(output_path: Path, statement: ParsedStatement, transactions: list[Transaction]) -> None:
        with open(output_path, mode="w", encoding="utf8") as file:
            writer = csv.writer(file)
            writer.writerow(statement.columns)

            for transaction in transactions:
                row: dict[str, str | float] = {
                    Columns.DATE: transaction.date,
                    Columns.DESCRIPTION: transaction.description,
                    Columns.AMOUNT: transaction.amount,
                    Columns.BALANCE: transaction.balance or 0,
                }
                writer.writerow([row[column] for column in statement.columns])

    @staticmethod
    def _write_json(output_path: Path, statement: ParsedStatement, transactions: list[Transaction]) -> None:
        with open(output_path, mode="w", encoding="utf8") as file:
            json.dump(statement_to_dict(statement, transactions), file, indent=2)
