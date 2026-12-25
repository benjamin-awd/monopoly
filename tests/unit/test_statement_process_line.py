from monopoly.banks import Hsbc, Ocbc
from monopoly.config import MultilineConfig
from monopoly.pdf import PdfPage
from monopoly.statements import BaseStatement
from monopoly.statements.transaction import Transaction


def test_get_transactions(statement: BaseStatement):
    pattern = Ocbc.credit.transaction_pattern
    statement.config.transaction_pattern = pattern

    statement.pages = [PdfPage("19/06 YA KUN KAYA TOAST 3.20\n20/06 FAIRPRICE FINEST 9.90")]
    transactions = statement.get_transactions()
    expected = [
        Transaction(
            transaction_date="19/06",
            description="YA KUN KAYA TOAST",
            amount=-3.2,
            direction=None,
        ),
        Transaction(
            transaction_date="20/06",
            description="FAIRPRICE FINEST",
            amount=-9.9,
            direction=None,
        ),
    ]
    assert transactions == expected


def test_check_bound(statement: BaseStatement):
    pattern = Ocbc.credit.transaction_pattern
    statement.config.transaction_pattern = pattern
    statement.config.transaction_bound = 30

    statement.pages = [PdfPage("19/06 YA KUN KAYA TOAST 3.20\n20/06 FAIRPRICE FINEST             9.90")]
    transactions = statement.get_transactions()
    expected = [
        Transaction(
            transaction_date="19/06",
            description="YA KUN KAYA TOAST",
            amount=-3.2,
            direction=None,
        ),
    ]
    statement.config.transaction_bound = None
    assert transactions == expected


def test_get_multiline_descriptions(statement: BaseStatement):
    pattern = Hsbc.credit.transaction_pattern
    statement.config.multiline_config = MultilineConfig(True)
    statement.config.transaction_pattern = pattern
    statement.pages = [PdfPage("04 Aug 02 Aug SHOPEE 3.20\n              CCY FEE 1.25\n              SINGAPORE SG")]
    transactions = statement.get_transactions()
    expected = [
        Transaction(
            transaction_date="02 Aug",
            description="SHOPEE CCY FEE 1.25 SINGAPORE SG",
            amount=-3.2,
            direction=None,
            posting_date="04 Aug",
        )
    ]
    assert transactions == expected


def test_get_transactions_returns_an_empty_list_when_nothing_matches(statement: BaseStatement):
    """
    No transactions is an empty list, not None.

    The optional return bought nothing — its only consumer tested falsiness,
    which handles [] identically — while forcing `| None` through every
    downstream signature.
    """
    statement.pages = [PdfPage("nothing here that looks like a transaction\n")]

    assert statement.get_transactions() == []
    assert statement.transactions == []
