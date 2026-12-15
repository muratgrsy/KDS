import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parents[1]))
from analysis import rules  # noqa: E402

USER = {"handmade": False, "monthly_budget_usd": 500, "languages": ["tr", "en"]}
MP = {"name": "Amazon", "handmade_only": 0, "allows_food": 1, "monthly_fee_usd": 40, "tr_support": 1}
FOOD = {"is_food": 1, "hs4": "1509"}


def test_electronics_and_toys_get_compliance_warnings():
    eu = country("DEU", "AB Gümrük Birliği")
    _, _, w = rules.evaluate({"country": eu, "mp": MP, "expected_profit": 5}, {"is_food": 0, "hs4": "8518"}, USER)
    assert any("CE" in x and "WEEE" in x for x in w)
    _, _, w = rules.evaluate({"country": country("USA", "Yok"), "mp": MP, "expected_profit": 5}, {"is_food": 0, "hs4": "9503"}, USER)
    assert any("CPSC" in x for x in w)


def country(iso3, agreement):
    return {"iso3": iso3, "zone": "AB", "lang": "en", "trade_agreement": agreement}


def test_uk_gets_uk_food_warning_not_eu():
    _, _, w = rules.evaluate({"country": country("GBR", "TR-UK STA"), "mp": MP, "expected_profit": 5}, FOOD, USER)
    assert any("Birleşik Krallık" in x for x in w) and not any(x.startswith("AB'ye") for x in w)


def test_handmade_only_and_loss_eliminate():
    etsy = {**MP, "name": "Etsy", "handmade_only": 1}
    out, reasons, _ = rules.evaluate({"country": country("DEU", "AB Gümrük Birliği"), "mp": etsy, "expected_profit": -1},
                                     {"is_food": 0, "hs4": "6912"}, USER)
    assert out and len(reasons) == 2
