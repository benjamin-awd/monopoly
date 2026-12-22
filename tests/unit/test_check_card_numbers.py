"""The card number hook. Valid numbers are built here, as written out they would trip it."""

import importlib.util
from pathlib import Path

import pytest

SCRIPT = Path(__file__).parents[2] / "scripts" / "check_card_numbers.py"
spec = importlib.util.spec_from_file_location("check_card_numbers", SCRIPT)
hook = importlib.util.module_from_spec(spec)
spec.loader.exec_module(hook)


def valid(prefix: str) -> str:
    return next(prefix + digit for digit in "0123456789" if hook.passes_luhn(prefix + digit))


CARD = valid("400000000000123")
AMEX = valid("37000000000123")
GROUPS = [CARD[i : i + 4] for i in range(0, 16, 4)]


@pytest.mark.parametrize(
    "text",
    [
        CARD,
        "-".join(GROUPS),
        " ".join(GROUPS),
        "  ".join(GROUPS),
        ".".join(GROUPS),
        f'# opens with e.g. "EXAMPLE CARD {"-".join(GROUPS)} NAME"',
        f"CARD NO.{CARD}",
        f"2026 {' '.join(GROUPS)}",  # another group of four in front
        AMEX,
        f"{AMEX[:4]} {AMEX[4:10]} {AMEX[10:]}",
    ],
)
def test_a_possible_card_is_found(text):
    assert hook.find_card_numbers(f"first line\n{text}") == [(2, (AMEX if AMEX[:4] in text else CARD)[-4:])]


@pytest.mark.parametrize(
    "text",
    [
        CARD[:-1] + str((int(CARD[-1]) + 1) % 10),  # fails the checksum
        f"a{CARD}",  # part of a hash
        f"{CARD}f",
        f"{CARD}7",  # too long
        f"0.{CARD}",
        "4000-XXXX-XXXX-1234",
        "100-000-221-6",
    ],
)
def test_anything_else_is_left_alone(text):
    assert hook.find_card_numbers(text) == []


def test_only_the_last_four_digits_are_printed(tmp_path, capsys):
    path = tmp_path / "example.py"
    path.write_text(f"# {CARD}")

    assert hook.main([str(path)]) == 1
    output = capsys.readouterr().out
    assert f"example.py:1: could be a real card number, ending {CARD[-4:]}" in output
    assert CARD not in output


def test_clean_and_binary_files_pass(tmp_path):
    clean, binary = tmp_path / "clean.py", tmp_path / "image.png"
    clean.write_text("nothing here")
    binary.write_bytes(b"\x89PNG\xff\xfe")

    assert hook.main([str(clean), str(binary)]) == 0
