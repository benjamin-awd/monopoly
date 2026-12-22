"""UOB heads each account's transactions with its name and number."""

from monopoly.banks.uob.uob import Uob
from monopoly.pdf import PdfPage
from monopoly.statements import DebitStatement

HEADER = "Date      Description                    Withdrawals     Deposits     Balance"


def _accounts(*pages):
    statement = DebitStatement(
        pages=[PdfPage(raw_text="\n".join(lines)) for lines in pages],
        bank_name="uob",
        config=Uob.debit,
        header=HEADER.lower(),
    )
    return [(t.description.split()[0], t.account) for t in statement.transactions]


def test_each_account_keeps_its_own_transactions():
    assert _accounts(
        [
            "Period: 01 Mar 2025 to 31 Mar 2025",
            "UOB One Account 111-222-333-4",
            HEADER,
            "02 Mar    KOPITIAM                            5.00                      95.00",
            "UOB Stash Account 555-666-777-8",
            HEADER,
            "03 Mar    TRANSFER                                          20.00      120.00",
        ],
        [
            "UOB Stash Account 555-666-777-8 (continued)",
            HEADER,
            "04 Mar    BAKERY                              3.00                     117.00",
        ],
    ) == [("KOPITIAM", "3334"), ("TRANSFER", "7778"), ("BAKERY", "7778")]


def test_a_number_inside_a_transaction_opens_no_section():
    assert _accounts(
        [
            "Period: 01 Mar 2025 to 31 Mar 2025",
            "UOB One Account 111-222-333-4",
            HEADER,
            "02 Mar    TRANSFER TO 999-888-777-6           5.00                      95.00",
            "03 Mar    BAKERY                              3.00                      92.00",
        ]
    ) == [("TRANSFER", "3334"), ("BAKERY", "3334")]
