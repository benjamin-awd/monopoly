"""Put back together rows that pdftotext split over neighbouring lines."""

import re

from monopoly.config import MultilineConfig
from monopoly.constants import Columns

# The last figure on a line, with an optional sign and currency prefix: "- $1,234.56", "- S$0.12", "RM5.00", "100.00".
TRAILING_AMOUNT = re.compile(r"(?:[+-]\s*)?[^\d\s]{0,3}\d{1,3}(?:,\d{3})*\.\d{2}\s*$")


def merge_wrapped_amounts(lines: list[str], pattern: re.Pattern[str]) -> list[str]:
    """
    Move an amount that wrapped onto the next line back into its row's column.

        Mar 20   Withdrawal from EXAMPLE TAX AUTHORITY ESTIMATED TAX   Debit               $1,008.15
                 PAYMENT                                                      - $100.00

    The merge is kept only if the row then matches `pattern`. The wrapped words stay for `multiline_descriptions`.
    """
    out = list(lines)
    for i in range(len(out) - 1):
        line, below = out[i], out[i + 1]
        if pattern.search(line) or pattern.search(below):
            continue
        if not (found := TRAILING_AMOUNT.search(below)):
            continue
        start, end = found.span()
        padded = line.ljust(end)
        merged = padded[:start] + found.group() + padded[end:]
        if not padded[start:end].strip() and pattern.search(merged):
            out[i], out[i + 1] = merged, below[:start]
    return out


def merge_straddled_descriptions(lines: list[str], pattern: re.Pattern[str]) -> list[str]:
    """
    Pull a description that wraps around its own row back onto that row.

                          TAX ON EXAMPLE FEE (Ref#
        12/05/2026 | 00:00                                         5.19
                          AB0000000001)

    Only rows that match `pattern` with an empty description are touched. A neighbouring line is taken when it is
    not itself a row and is indented past the row's first column. The line count is unchanged.
    """
    out = list(lines)
    for i, line in enumerate(out):
        match = pattern.search(line)
        if not match or match.group(Columns.DESCRIPTION).strip():
            continue
        taken = [
            j
            for j in (i - 1, i + 1)
            if 0 <= j < len(out)
            and out[j].strip()
            and not pattern.search(out[j])
            and len(out[j]) - len(out[j].lstrip()) > match.start()
        ]
        pos = match.start(Columns.DESCRIPTION)
        merged = f"{line[:pos]}{' '.join(out[j].strip() for j in taken)} {line[pos:]}"
        if taken and pattern.search(merged):
            out[i] = merged
            for j in taken:
                out[j] = ""
    return out


def repair_lines(lines: list[str], pattern: re.Pattern[str], config: MultilineConfig) -> list[str]:
    """Apply the repairs a bank has turned on. The line count never changes, so line positions stay valid."""
    if config.multiline_amount:
        lines = merge_wrapped_amounts(lines, pattern)
    if config.straddled_descriptions:
        lines = merge_straddled_descriptions(lines, pattern)
    return lines
