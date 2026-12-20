<img src="https://raw.githubusercontent.com/benjamin-awd/monopoly/main/docs/logo.svg" width="396" height="91">

-----------------
[![Streamlit](https://static.streamlit.io/badges/streamlit_badge_black_white.svg)](https://monopoly.streamlit.app)
[![Tests](https://github.com/benjamin-awd/monopoly/actions/workflows/tests.yaml/badge.svg?branch=main&event=push)](https://github.com/benjamin-awd/monopoly/actions/workflows/tests.yaml)
[![CI](https://github.com/benjamin-awd/monopoly/actions/workflows/ci.yaml/badge.svg?branch=main&event=push)](https://github.com/benjamin-awd/monopoly/actions/workflows/ci.yaml)
[![License: AGPL 3.0](https://img.shields.io/badge/License-AGPL%203.0-blue)](https://opensource.org/license/agpl-v3)

Monopoly is a Python library & CLI that converts bank statement PDFs to CSV.

[![Try Monopoly: Bank Statement PDF to CSV on Socialistic](https://socialistic.ai/api/embed/monopoly-d6f488?lang=en)](https://socialistic.ai/en/skill/monopoly-d6f488?utm_source=github&utm_medium=readme&utm_campaign=20261209-libreoffice-file-problems-social&utm_content=badge)

![](https://raw.githubusercontent.com/benjamin-awd/monopoly/main/docs/monopoly.gif)

Supported banks:
| Bank                                   | Credit Statement   | Debit Statement       |
|----------------------------------------|--------------------|-----------------------|
| American Express (Singapore Platinum, US) | ✅              | ❌                   |
| Bank of America                        | ✅                 | ✅                   |
| Bank of Montreal (BMO)                 | ✅                 | ✅                   |
| Canadian Imperial Bank of Commerce (CIBC) | ✅                 | ✅                   |
| Canadian Tire Bank                     | ✅                 | ❌                   |
| Capital One Canada                     | ✅                 | ❌                   |
| Capital One 360 (US)                   | ❌                 | ✅                   |
| Chase                                  | ✅                 | ❌                   |
| CIMB (Singapore)                       | ✅                 | ❌                   |
| Citibank                               | ✅                 | ❌                   |
| DBS/POSB                               | ✅                 | ✅                   |
| HDFC Bank (India)                      | ✅                 | ❌                   |
| HSBC                                   | ✅                 | ❌                   |
| Maybank                                | ✅                 | ✅                   |
| OCBC                                   | ✅                 | ✅                   |
| Royal Bank of Canada (RBC)             | ✅                 | ✅                   |
| Schwab Bank                            | N/A                | ✅                   |
| Scotiabank                             | ✅                 | ✅                   |
| Standard Chartered                     | ✅                 | ❌                   |
| TD Canada Trust                        | ✅                 | ✅                   |
| Trust                                  | ✅                 | ❌                   |
| UOB                                    | ✅                 | ✅                   |
| US Bank                                | ✅                 | ❌                   |
| Zürcher Kantonalbank                   | ❌                 | ✅                   |

## Install
Prefer to test a statement before installing locally? You can [convert a bank statement PDF online in your browser](https://socialistic.ai/en/skill/monopoly-d6f488?utm_source=github&utm_medium=readme&utm_campaign=20261209-libreoffice-file-problems-social&utm_content=hyperlink) without installing system dependencies.

Monopoly is a pip-installable Python package on [PyPI](https://pypi.org/project/monopoly-core) under the name `monopoly-core`.

Since Monopoly uses `pdftotext`, you'll need to install additional dependencies:

```sh
apt-get install build-essential libpoppler-cpp-dev ocrmypdf
```

or

```sh
brew install gcc@11 poppler ocrmypdf
```

Then install with pipx:
```sh
pipx install monopoly-core
```

For additional OCR support:
```sh
pipx install 'monopoly-core[ocr]'
```

## Usage
Monopoly runs in your terminal, allowing you to extract, transform and write bank statements to a CSV file.

To list commands and options:
```sh
monopoly --help
```

You can run it on a single statement
```sh
monopoly src/monopoly/examples/example_statement.pdf
```

or multiple statements
```sh
monopoly ./statements
```

To keep the output filename the same as the input (with a `.csv` extension), pass:
```sh
monopoly path/to/file.pdf --output ./out --preserve-filename
```

By default Monopoly writes a 4-column CSV. Pass `--format json` for a richer,
versioned schema (`schema_version`, statement metadata, payment summary, and a
stable per-transaction `id`):
```sh
monopoly path/to/file.pdf --output ./out --format json
```
Each transaction also carries `currency` (the statement's settlement currency),
`posting_date`, a normalized `direction` (`"credit"`/`"debit"`), and a nullable
`account` slot. Per-transaction FX/original-currency and account last-4 extraction
are a planned follow-up (currently `null`).

If you need to run monopoly on a password protected file, ensure that passwords are set in the .env file:
```sh
cp .env.template .env
PDF_PASSWORDS=["password1","password2"]
```

Monopoly can also be run as a Python [library](src/monopoly/examples/single_statement.py):
```bash
python3 src/monopoly/examples/single_statement.py
```

## Features
- Parses PDFs using predefined configuration classes per bank.
- Handles locked PDFs with credentials passed via environment variables.
- Supports adding OCR for image-based bank statements.
- Provides a generic parser that can be used without any predefined configuration (caveat emptor).
- Includes a safety check (enabled by default) that validates totals for debit or credit statements.

## Development

Want to add a bank but can't share a real statement? See
[CONTRIBUTING.md](CONTRIBUTING.md) for the redacted text-fixture path
(`monopoly-fixture dump` / `build`).

Clone the repo
```bash
git clone https://github.com/benjamin-awd/monopoly.git
```

Install system dependencies and the Python environment
```bash
make setup
```
On Linux this uses `apt` (`build-essential`, `libpoppler-cpp-dev`); elsewhere it uses [Homebrew](https://brew.sh/) (`brew bundle`). Python itself is provisioned by `uv` (pinned in `.python-version`), not Homebrew.
