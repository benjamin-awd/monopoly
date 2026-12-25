import re

from monopoly.statements import CreditStatement


def test_prev_month_balance_found(credit_statement: CreditStatement):
    expected = "LAST MONTH'S BALANCE   84.89"

    pattern = re.compile(r"(?P<description>LAST MONTH'S BALANCE?)\s+(?P<amount>[\d.,]+)")
    credit_statement.config.prev_balance_pattern = pattern
    credit_statement.pages[0].lines = ["LAST MONTH'S BALANCE   84.89"]

    result = credit_statement.get_prev_month_balances()
    assert result[0].match.group() == expected
    assert (result[0].page_num, result[0].line_num) == (0, 0)


def test_multiple_prev_month_balance(credit_statement: CreditStatement):
    expected = [
        "LAST MONTH'S BALANCE   84.89",
        "LAST MONTH'S BALANCE  123.12",
    ]

    pattern = re.compile(r"(?P<description>LAST MONTH'S BALANCE?)\s+(?P<amount>[\d.,]+)")
    credit_statement.config.prev_balance_pattern = pattern
    credit_statement.pages[0].lines = [
        "LAST MONTH'S BALANCE   84.89",
        "foo",
        "LAST MONTH'S BALANCE  123.12",
    ]

    results = [balance.match.group() for balance in credit_statement.get_prev_month_balances()]
    assert results == expected


def test_prev_month_balance_not_found(credit_statement: CreditStatement):
    credit_statement.config.prev_balance_pattern = re.compile("foobar")
    credit_statement.pages[0].raw_text = "RawTextNotContainingPreviousMonthBalance"

    result = credit_statement.get_prev_month_balances()
    assert not result
