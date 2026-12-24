import json
import re
import shutil
from dataclasses import replace
from pathlib import Path

import pytest
from click.testing import CliRunner

from monopoly import banks
from monopoly.cli import (
    get_statement_paths,
    monopoly,
    pprint_transactions,
)
from monopoly.cli.models import Report, Result
from monopoly.examples.example_bank import ExampleBank
from monopoly.pipeline import Pipeline
from monopoly.statements.transaction import Transaction


@pytest.fixture
def mock_results():
    result1 = Result(source_file_name="statement1.pdf", target_file_name="processed1.csv")
    result2 = Result(
        source_file_name="statement2.pdf",
        error_info={
            "message": "Error",
            "traceback": "Traceback (most recent call last)",
        },
    )
    return [result1, result2]


@pytest.fixture
def test_directory() -> Path:
    return Path("tests/integration/test_cli").resolve()


@pytest.fixture
def cli_runner():
    return CliRunner()


def test_display_report(mock_results, capsys):
    report = Report(results=mock_results)
    report.display_report()
    captured = capsys.readouterr()
    printed_output = captured.out.strip().split("\n")
    assert "1 statement(s) had errors while processing" in printed_output
    assert "1 statement(s) processed" in printed_output
    assert "statement1.pdf -> processed1.csv" in printed_output
    assert "statement2.pdf -- Error" in printed_output

    # Test verbose output
    report.display_report(verbose=True)
    captured = capsys.readouterr()
    printed_output = captured.out.strip().split("\n")
    assert "statement2.pdf -- Traceback (most recent call last)" in printed_output


def test_help_command(cli_runner: CliRunner) -> None:
    help_results = cli_runner.invoke(monopoly, args="--help")
    assert help_results.exit_code == 0
    assert help_results.stdout.startswith("Usage: monopoly")


def test_monopoly_output(cli_runner: CliRunner, tmp_path: Path):
    output_dir = tmp_path / "results"
    output_dir.mkdir()

    # Pass the PDF path from the fixture and the temporary output directory
    result = cli_runner.invoke(monopoly, ["src/monopoly/examples/example_statement.pdf", "--output", str(output_dir)])

    assert result.exit_code == 0
    assert "1 statement(s) processed" in result.output

    # Check that a CSV output file was created
    csv_files = [f.name for f in output_dir.glob("*.csv")]
    assert len(csv_files) == 1, f"Expected exactly one CSV file, found {len(csv_files)}"
    assert csv_files[0] in result.output


def test_monopoly_output_json(cli_runner: CliRunner, tmp_path: Path):
    output_dir = tmp_path / "results"
    output_dir.mkdir()

    result = cli_runner.invoke(
        monopoly,
        ["src/monopoly/examples/example_statement.pdf", "--output", str(output_dir), "--format", "json"],
    )

    assert result.exit_code == 0
    assert "1 statement(s) processed" in result.output

    # exactly one .json and no .csv written
    json_files = [f.name for f in output_dir.glob("*.json")]
    assert len(json_files) == 1, f"Expected exactly one JSON file, found {len(json_files)}"
    assert json_files[0] in result.output
    assert not [f.name for f in output_dir.glob("*.csv")]

    data = json.loads((output_dir / json_files[0]).read_text())
    assert data["schema_version"] == 2
    assert data["transactions"]
    assert data["transactions"][0]["id"]

    # the example statement's previous-balance line is routed into `balances`,
    # not `transactions`
    assert len(data["balances"]) == 1
    assert data["balances"][0]["type"] == "previous"
    assert not any("PREVIOUS BALANCE" in t["description"].upper() for t in data["transactions"])


def test_monopoly_output_csv_explicit(cli_runner: CliRunner, tmp_path: Path):
    # --format csv is the default behaviour: one .csv, no .json
    output_dir = tmp_path / "results"
    output_dir.mkdir()

    result = cli_runner.invoke(
        monopoly,
        ["src/monopoly/examples/example_statement.pdf", "--output", str(output_dir), "--format", "csv"],
    )

    assert result.exit_code == 0
    csv_files = [f.name for f in output_dir.glob("*.csv")]
    assert len(csv_files) == 1
    assert not [f.name for f in output_dir.glob("*.json")]


def test_monopoly_output_preserve_filename(cli_runner: CliRunner, tmp_path: Path):
    output_dir = tmp_path / "results"
    output_dir.mkdir()

    result = cli_runner.invoke(
        monopoly,
        [
            "src/monopoly/examples/example_statement.pdf",
            "--output",
            str(output_dir),
            "--preserve-filename",
        ],
    )

    assert result.exit_code == 0
    assert "1 statement(s) processed" in result.output

    expected_csv_path = output_dir / "example_statement.csv"
    assert expected_csv_path.exists()
    assert str(expected_csv_path.name) in result.output


def test_monopoly_preserve_filename_without_output(cli_runner: CliRunner):
    with cli_runner.isolated_filesystem():
        repo_root = Path(__file__).resolve().parents[2]
        src_pdf = repo_root / "src/monopoly/examples/example_statement.pdf"
        Path("example_statement.pdf").write_bytes(src_pdf.read_bytes())

        result = cli_runner.invoke(
            monopoly,
            [
                "example_statement.pdf",
                "--preserve-filename",
            ],
        )

        assert result.exit_code == 0
        expected_csv_path = Path("example_statement.csv")
        assert expected_csv_path.exists()
        assert str(expected_csv_path.name) in result.output


def test_monopoly_pprint(cli_runner: CliRunner):
    result = cli_runner.invoke(
        monopoly, ["src/monopoly/examples/example_statement.pdf", "--pprint", "--single-process"]
    )

    assert result.exit_code == 0

    output = result.output
    assert "| date       | description                       |   amount |" in output
    assert "| 2023-07-02 | LAST MONTH'S BALANCE              |  -412.16 |" in output
    assert "| 2023-07-18 | CASH REBATE                       |     1.38 |" in output


def test_monopoly_no_pdf(cli_runner: CliRunner):
    with cli_runner.isolated_filesystem():
        with open("file.txt", "w") as f:
            f.write("not a pdf file")
        result = cli_runner.invoke(monopoly, ["file.txt"])
    assert result.exit_code == 1
    assert "Could not find .pdf files" in result.output


def test_get_statement_paths(test_directory: Path):
    path = test_directory
    expected = {
        path / "top_level.pdf",
        path / "top_level_2.pdf",
        path / "nested_directory/nested.pdf",
    }
    res = get_statement_paths(test_directory.iterdir())
    assert res == expected


def test_version_command(cli_runner: CliRunner):
    results = cli_runner.invoke(monopoly, args="--version")
    assert results.exit_code == 0
    assert results.stdout.startswith("monopoly, version ")
    semver_pattern = r"\d+\.\d+.\d+"
    match = re.search(semver_pattern, results.stdout)
    assert match, "Semantic version number not in output"


def test_pprint_transactions(capsys, statement):
    file = Path("test_file.md")
    transactions = [
        Transaction(transaction_date="2023-01-01", description="Transaction 1", amount=100.00),
        Transaction(transaction_date="2023-01-01", description="Transaction 2", amount=123.12),
    ]
    pprint_transactions(transactions, statement, file)
    captured = capsys.readouterr()
    expected_output = (
        "test_file.md\n"
        "+------------+---------------+----------+\n"
        "| date       | description   |   amount |\n"
        "|------------+---------------+----------|\n"
        "| 2023-01-01 | Transaction 1 |     -100 |\n"
        "| 2023-01-01 | Transaction 2 |  -123.12 |\n"
        "+------------+---------------+----------+\n"
        "\n"
    )
    assert captured.out == expected_output


def test_monopoly_bank_override(cli_runner: CliRunner, tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    def fail_detection(*_args, **_kwargs):
        pytest.fail("--bank should skip bank detection")

    monkeypatch.setattr(banks, "banks", [*banks.banks, ExampleBank])
    monkeypatch.setattr(banks.BankDetector, "detect_bank", fail_detection)

    result = cli_runner.invoke(
        monopoly,
        ["src/monopoly/examples/example_statement.pdf", "--bank", "Example", "--output", str(tmp_path)],
    )

    assert result.exit_code == 0
    assert "1 statement(s) processed" in result.output
    (csv_file,) = tmp_path.glob("*.csv")
    assert csv_file.name.startswith("example-credit-")


def test_monopoly_bank_override_unknown(cli_runner: CliRunner):
    result = cli_runner.invoke(monopoly, ["src/monopoly/examples/example_statement.pdf", "--bank", "nope"])

    assert result.exit_code == 2
    assert "'nope' is not a supported bank" in result.output
    assert "dbs" in result.output


EXAMPLE_PDF = "src/monopoly/examples/example_statement.pdf"


@pytest.fixture
def same_name_in_two_folders(tmp_path: Path) -> Path:
    for folder, name in (("january", "statement.pdf"), ("february", "Statement.pdf")):
        (tmp_path / "in" / folder).mkdir(parents=True)
        shutil.copy(EXAMPLE_PDF, tmp_path / "in" / folder / name)
    (tmp_path / "out").mkdir()
    return tmp_path


def test_preserve_filename_refuses_to_overwrite(cli_runner: CliRunner, same_name_in_two_folders: Path):
    folders = [str(same_name_in_two_folders / "in"), "--output", str(same_name_in_two_folders / "out")]

    result = cli_runner.invoke(monopoly, [*folders, "--preserve-filename"])

    assert result.exit_code == 2
    assert "january" in result.output
    assert "february" in result.output
    assert not list((same_name_in_two_folders / "out").iterdir())


def test_preserve_filename_without_output_keeps_both(cli_runner: CliRunner, same_name_in_two_folders: Path):
    result = cli_runner.invoke(
        monopoly, [str(same_name_in_two_folders / "in"), "--preserve-filename", "--single-process"]
    )

    assert result.exit_code == 0
    assert len(list((same_name_in_two_folders / "in").glob("*/*.csv"))) == 2


@pytest.mark.parametrize(
    ("args", "bank_has_totals", "warns"),
    [([EXAMPLE_PDF], False, True), ([EXAMPLE_PDF], True, False), ([EXAMPLE_PDF, "--nosafe"], False, False)],
)
def test_warns_when_the_bank_prints_no_totals(tmp_path, monkeypatch, args, bank_has_totals, warns):
    extract = Pipeline.extract

    def extract_with_config(self, *, safety_check=True):
        statement = extract(self, safety_check=safety_check)
        statement.config = replace(statement.config, safety_check=bank_has_totals)
        return statement

    monkeypatch.setattr(Pipeline, "extract", extract_with_config)
    result = CliRunner().invoke(monopoly, [*args, "--output", str(tmp_path)])

    assert result.exit_code == 0
    assert ("no totals to check against" in result.output) is warns
