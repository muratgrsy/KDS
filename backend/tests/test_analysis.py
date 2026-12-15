"""Algoritmaların bilinen örneklerle doğrulanması.  Çalıştırma:  python -m pytest -q"""
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).parents[1]))
from analysis import forecast, mcdm, profit  # noqa: E402
from analysis.hs_match import HSMatcher  # noqa: E402


def test_topsis_dominant_alternative_wins():
    X = [[10, 1], [5, 5], [1, 10]]  # kriter1 fayda, kriter2 maliyet -> ilk alternatif her ikisinde en iyi
    s = mcdm.topsis(X, [0.5, 0.5], [True, False])
    assert s.argmax() == 0 and s.argmin() == 2
    assert np.isclose(s[0], 1) and np.isclose(s[2], 0)


def test_ahp_consistent_matrix():
    # Tam tutarlı matris: w = (0.6, 0.3, 0.1)
    w = np.array([0.6, 0.3, 0.1])
    r = mcdm.ahp(w[:, None] / w[None, :])
    assert np.allclose(r["weights"], w) and r["cr"] < 1e-9 and r["consistent"]
    json.dumps(r)  # API yanıtı olarak serileştirilebilmeli (numpy tipleri sızmamalı)


def test_sensitivity_lead_sign_matches_top_change():
    # İki alternatif, iki fayda kriteri: biri kriter1'de, öteki kriter2'de güçlü.
    X = [[10, 4], [4, 9]]
    s = mcdm.sensitivity(X, [0.6, 0.4], [True, True])
    assert s["base_top"] == 0 and s["base_lead"] > 0
    for c in s["criteria"]:
        for r in c["runs"]:
            assert (r["lead"] > 0) == (r["top"] == s["base_top"])


def test_ahp_inconsistent_matrix_flagged():
    r = mcdm.ahp([[1, 9, 1 / 9], [1 / 9, 1, 9], [9, 1 / 9, 1]])
    assert not r["consistent"]


def test_unit_profit_breakdown_adds_up():
    c = {"vat_pct": 20}
    z = {"base_usd": 8, "per_kg_usd": 5}
    mp = {"commission_pct": 10, "per_item_fee_usd": 0, "monthly_fee_usd": 0}
    p = profit.unit_profit(120, 30, 1, c, z, mp, duty_pct=0, monthly_capacity=100)
    # 120/1.2=100 net, 12 komisyon, 13 kargo, 30 maliyet -> 45 kâr
    assert np.isclose(p["profit"], 45) and np.isclose(p["margin"], 0.45)


def test_break_even_price_zeroes_profit():
    c = {"vat_pct": 20}
    z = {"base_usd": 8, "per_kg_usd": 5}
    mp = {"commission_pct": 10, "per_item_fee_usd": 0.4, "monthly_fee_usd": 40}
    be = profit.break_even_price(30, 1, c, z, mp, duty_pct=5, monthly_capacity=100)
    # 30 maliyet + 13 kargo + 2,15 gümrük + 0,4 aylık pay + 0,4 adet ücreti = 45,95; eğim 1/1,2 − 0,1 -> ~62,66 USD
    assert np.isclose(profit.unit_profit(be, 30, 1, c, z, mp, 5, 100)["profit"], 0)
    assert np.isclose(be, 45.95 / (1 / 1.2 - 0.1))


def test_monte_carlo_matches_deterministic_mean():
    c = {"vat_pct": 20}
    z = {"base_usd": 8, "per_kg_usd": 5}
    mp = {"commission_pct": 10, "per_item_fee_usd": 0, "monthly_fee_usd": 0}
    risk = {"fx_sigma": 0, "shipping_sigma": 0, "price_sigma": 0, "n": 100}
    mc = profit.monte_carlo(120, 300, 10, 1, c, z, mp, 0, 100, risk=risk)
    assert np.isclose(mc["mean"], 45) and mc["loss_prob"] == 0


def test_forecast_follows_trend():
    years = list(range(2015, 2025))
    f = forecast.forecast(years, [100 * 1.1 ** i for i in range(10)])
    assert f["growth"] > 0 and f["mape"] < 0.1 and f["forecast"][0]["year"] == 2025


def test_hs_match_turkish_suffixes():
    products = pd.read_csv(Path(__file__).parents[1] / "data/static/products.csv", dtype={"hs4": str})
    m = HSMatcher(products)
    assert m.match("el yapımı seramik kupalar")[0]["hs"] == "6912"
    assert m.match("ZEYTİNYAĞI")[0]["hs"] == "1509"
    assert m.match("deri cüzdan")[0]["hs"] == "4202"
    # Yeni kategoriler
    assert m.match("çam balı")[0]["hs"] == "0409"
    assert m.match("bakır cezve")[0]["hs"] == "7418"
    assert m.match("ipek eşarp")[0]["hs"] == "6214"
    # Genişletilmiş ürün yelpazesi (ayakkabı, tekstil, elektronik, otomotiv, gıda)
    for q, hs in [("spor ayakkabı", "6404"), ("tişört", "6109"), ("türk kahvesi", "0901"),
                  ("araba yedek parçası", "8708"), ("fren balatası", "6813"), ("kulaklık", "8518"),
                  ("kedi maması", "2309"), ("darbuka", "9206"), ("kuru incir", "0804"), ("bebek arabası", "8715")]:
        assert m.match(q)[0]["hs"] == hs, q
