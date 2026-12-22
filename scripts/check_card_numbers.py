"""
Refuse files holding a number that could be a real payment card.

Every real card number passes the Luhn checksum, so made-up examples must fail it.
Only the last 4 digits are reported, as CI logs are public.
"""

import re
import sys
from pathlib import Path

SEPARATOR = r"(?: {1,3}|[-.])?"
# a hex character on either side means a hash, and "0." in front a decimal
CARD_NUMBER = re.compile(
    r"(?<![0-9a-f])(?<!\d\.)(?="
    rf"([2-6]\d{{3}}({SEPARATOR})\d{{4}}\2\d{{4}}\2\d{{4}}"
    rf"|3[47]\d{{2}}({SEPARATOR})\d{{6}}\3\d{{5}})"
    r"(?![0-9a-f]))"
)


def passes_luhn(digits: str) -> bool:
    total = 0
    for position, digit in enumerate(reversed(digits)):
        value = int(digit) * (1 + position % 2)
        total += value - 9 if value > 9 else value
    return total % 10 == 0


def find_card_numbers(text: str) -> list[tuple[int, str]]:
    """Return the line number and last 4 digits of each possible card."""
    found = []
    for line_number, line in enumerate(text.splitlines(), start=1):
        for match in CARD_NUMBER.finditer(line):
            digits = re.sub(r"\D", "", match.group(1))
            if passes_luhn(digits):
                found.append((line_number, digits[-4:]))
    return found


def main(paths: list[str]) -> int:
    failed = False
    for path in paths:
        for line_number, last4 in find_card_numbers(Path(path).read_text(encoding="utf-8", errors="ignore")):
            print(f"{path}:{line_number}: could be a real card number, ending {last4}")
            failed = True
    if failed:
        print("If it is made up, change a digit so that it fails the card checksum.")
    return int(failed)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
