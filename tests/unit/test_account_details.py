"""Product names and per-card totals. Every name, number and amount here is made up."""

import pytest

from monopoly.banks import BankOfAmerica, Cimb, Citibank, Dbs, Hsbc, Ocbc, StandardChartered, Uob
from monopoly.config import StatementConfig
from monopoly.pdf import PdfPage
from monopoly.statements import AccountDetails
from monopoly.statements.account_details import AccountDetailsExtractor
from monopoly.statements.account_resolver import AccountResolver


def read(config: StatementConfig, *pages: str) -> list[AccountDetails]:
    parsed = [PdfPage(raw_text=page) for page in pages]
    return AccountDetailsExtractor(parsed, config, AccountResolver(parsed, config)).extract()


UOB_TWO_CARDS = """
   Card Name             Card Number             Name on Card        Amount to      Minimum
   ONE CARD              4000-0000-0000-1111     PAT SAMPLETON        1,204.50       60.00
   LADY'S SOLITAIRE      4000-0000-0000-2223     PAT SAMPLETON           35.20 CR     0.00
                                                                     1,169.30       60.00
   ONE CARD
   4000-0000-0000-1111 PAT SAMPLETON
   LADY'S SOLITAIRE
   4000-0000-0000-2223 PAT SAMPLETON (continued)
"""


def test_each_card_on_a_statement_has_its_own_name_and_total():
    assert read(Uob.credit, UOB_TWO_CARDS) == [
        AccountDetails("1111", "ONE CARD", 1204.50),
        AccountDetails("2223", "LADY'S SOLITAIRE", -35.20),
    ]


@pytest.mark.parametrize(
    ("config", "text", "expected"),
    [
        (
            Citibank.credit,
            (
                "  CITI PRESTIGE MASTERCARD 4000 0000 0000 3333        Payment Due Date: April 6, 2022\n"
                "           4000000000003333                   310.80               50.00\n"
            ),
            AccountDetails("3333", "CITI PRESTIGE MASTERCARD", 310.80),
        ),
        (
            Dbs.credit,
            (
                "DBS ESSO PLATINUM CARD NO.: 4000 0000 0000 4444\n"
                "   DBS ESSO PLATINUM     $      550.00   $    50.00      4000 0000 0000 4444\n"
            ),
            AccountDetails("4444", "DBS ESSO PLATINUM", 550.0),
        ),
        (
            Ocbc.credit,
            (
                "OCBC TITANIUM REWARDS\nPAT SAMPLETON        4000-0000-0000-5556\n"
                "  (S$)       PAYMENT (S$)\n4000-0000-0000-5556     210.00     50.00\n"
            ),
            AccountDetails("5556", "OCBC TITANIUM REWARDS", 210.0),
        ),
        (
            Cimb.credit,
            (
                "CIMB WORLD MASTERCARD 4000-0000-0000-6666 PAT SAMPLETON\n"
                " CIMB WORLD MASTERCARD    4000-0000-0000-6666    S$2,017.54   S$60.53   05 Oct 2026\n"
            ),
            AccountDetails("6666", "CIMB WORLD MASTERCARD", 2017.54),
        ),
    ],
)
def test_card_name_and_total(config, text, expected):
    assert read(config, text) == [expected]


def test_a_closed_ocbc_card_has_a_notice_beside_its_name():
    text = (
        "OCBC TITANIUM REWARDS      Your account has been closed. Kindly arrange for full payment, if\n"
        "                           any. Kindly return all cards.\n\n\n"
        "PAT SAMPLETON        4000-0000-0000-5556\n\n"
        "OCBC VOYAGE CARD\nPAT SAMPLETON        4000-0000-0000-1111\n"
    )
    assert read(Ocbc.credit, text) == [
        AccountDetails("5556", "OCBC TITANIUM REWARDS"),
        AccountDetails("1111", "OCBC VOYAGE CARD"),
    ]


def test_a_standard_chartered_card_is_listed_once_when_the_summary_has_another_number():
    text = (
        "   JOURNEY CREDIT CARD\n"
        "                                 88.40              50.00\n"
        "   4000-00XX-XXXX-3333\n\n"
        "   TOTAL                         88.40              50.00\n\n"
        "   JOURNEY CREDIT CARD                              4000-00XX-XXXX-4444\n"
    )
    assert read(StandardChartered.credit, text) == [AccountDetails("4444", "JOURNEY CREDIT CARD", 88.40)]


def test_each_standard_chartered_card_has_its_own_total():
    text = (
        "   JOURNEY CREDIT CARD\n"
        "                                 88.40              50.00\n"
        "   4000-00XX-XXXX-3333\n"
        "   SMART CREDIT CARD\n"
        "                                 10.00              10.00\n"
        "   4000-00XX-XXXX-4444\n"
        "   TOTAL                         98.40              60.00\n\n"
        "   JOURNEY CREDIT CARD                              4000-00XX-XXXX-3333\n"
        "   SMART CREDIT CARD                                4000-00XX-XXXX-4444\n"
    )
    assert read(StandardChartered.credit, text) == [
        AccountDetails("3333", "JOURNEY CREDIT CARD", 88.40),
        AccountDetails("4444", "SMART CREDIT CARD", 10.0),
    ]


def test_a_uob_statement_in_credit_has_no_summary_table():
    text = """
         ONE CARD

         4000-0000-0000-1111 PAT SAMPLETON
             TOTAL BALANCE FOR ONE CARD                 1,020.30 CR
    """
    assert read(Uob.credit, text) == [AccountDetails("1111", "ONE CARD", -1020.30)]


HSBC = "HSBC TRAVELONE\nHSBC Bank (Singapore) Limited\n PAT SAMPLETON 4000-XXXX-XXXX-7777\n"


def test_a_name_without_a_number_is_the_only_cards():
    assert read(Hsbc.credit, HSBC) == [AccountDetails("7777", "HSBC TRAVELONE")]


def test_a_name_without_a_number_is_nobodys_when_there_are_several():
    pages = (HSBC, "PAT SAMPLETON 4000-XXXX-XXXX-8888")
    assert read(Hsbc.credit, *pages) == [AccountDetails("7777"), AccountDetails("8888")]


@pytest.mark.parametrize(
    ("config", "text", "expected"),
    [
        (
            Uob.debit,
            "   Stash Account 375-908-221-6\n   Stash Account 375-908-221-6 (continued)\n",
            [AccountDetails("2216", "Stash Account")],
        ),
        (
            Dbs.consolidated,
            "DBS Vantage Savings          Account No. 123-456789-0\nPOSB Everyday Savings    Account No. 123-45678-9\n",
            [AccountDetails("7890", "DBS Vantage Savings"), AccountDetails("6789", "POSB Everyday Savings")],
        ),
        (
            Ocbc.debit,
            "   FRANK ACCOUNT          01 SEP 2024 TO 30 SEP 2024\n\n   Account No. 987654321098\n",
            [AccountDetails("1098", "FRANK ACCOUNT")],
        ),
        (
            BankOfAmerica.debit,
            (
                "Adv SafeBalance Banking     1000 0000 2222      $41.07       Page 3\n"
                "Advantage Savings           1000 0000 3333      -$5.00       Page 5\n"
                "Account number: 1000 0000 2222\nAccount number: 1000 0000 3333\n"
            ),
            [AccountDetails("2222", "Adv SafeBalance Banking"), AccountDetails("3333", "Advantage Savings")],
        ),
    ],
)
def test_bank_accounts_are_named_and_owe_nothing(config, text, expected):
    assert read(config, text) == expected


def test_an_account_with_nothing_printed_is_still_listed():
    assert read(Uob.credit, "4000-0000-0000-1111 PAT SAMPLETON") == [AccountDetails("1111")]


def test_a_statement_without_numbers_lists_none():
    assert read(Uob.credit, "Statement Date 01 JAN 2025") == []
