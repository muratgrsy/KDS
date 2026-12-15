"""Birim kâr hesabı (satış fiyatından komisyon, kargo, gümrük ve KDV düşülür) ve Monte Carlo risk analizi."""
import numpy as np

# Belirsizlik varsayımları (API'den değiştirilebilir)
DEFAULT_RISK = {"fx_sigma": 0.10, "shipping_sigma": 0.15, "price_sigma": 0.08, "n": 5000}


def unit_profit(price_usd, cost_usd, weight_kg, country, zone, mp, duty_pct, monthly_capacity, ship_mult=1.0):
    """Tek birim için kâr dökümü (USD). Fiyat, tüketicinin ödediği KDV dahil fiyattır.
    Sayı ya da numpy dizisi alır; Monte Carlo aynı formülü dizilerle çağırır."""
    net_price = price_usd / (1 + country["vat_pct"] / 100)
    commission = price_usd * mp["commission_pct"] / 100 + mp["per_item_fee_usd"]
    shipping = (zone["base_usd"] + zone["per_kg_usd"] * weight_kg) * ship_mult
    duty = (cost_usd + shipping) * duty_pct / 100  # gümrük değeri ≈ mal + navlun (CIF)
    fixed = mp["monthly_fee_usd"] / max(monthly_capacity, 1)
    profit = net_price - commission - shipping - duty - fixed - cost_usd
    return {
        "price": price_usd, "vat": price_usd - net_price, "commission": commission,
        "shipping": shipping, "duty": duty, "fixed_fee": fixed, "cost": cost_usd,
        "profit": profit, "margin": profit / net_price,
    }


def break_even_price(cost_usd, weight_kg, country, zone, mp, duty_pct, monthly_capacity):
    """Birim kârı sıfırlayan satış fiyatı (USD). Kâr fiyatla doğrusal: p·(1/(1+KDV) − komisyon) − sabitler = 0."""
    p = unit_profit(1.0, cost_usd, weight_kg, country, zone, mp, duty_pct, monthly_capacity)
    fixed_costs = p["shipping"] + p["duty"] + p["fixed_fee"] + p["cost"] + mp["per_item_fee_usd"]
    slope = 1 / (1 + country["vat_pct"] / 100) - mp["commission_pct"] / 100
    return float(fixed_costs / slope) if slope > 0 else None  # komisyon+KDV fiyatın tamamını yiyorsa başabaş yok


def monte_carlo(price_usd, cost_try, usd_try, weight_kg, country, zone, mp, duty_pct, monthly_capacity,
                risk=None, seed=42):
    """Kur, kargo ve satış fiyatı belirsizliği altında birim kâr dağılımı."""
    r = {**DEFAULT_RISK, **(risk or {})}
    rng = np.random.default_rng(seed)
    n = int(r["n"])
    fx = usd_try * np.exp(rng.normal(0, r["fx_sigma"], n))
    ship_mult = np.clip(rng.normal(1, r["shipping_sigma"], n), 0.5, None)
    price = price_usd * np.clip(rng.normal(1, r["price_sigma"], n), 0.5, None)

    profit = unit_profit(price, cost_try / fx, weight_kg, country, zone, mp, duty_pct, monthly_capacity,
                         ship_mult)["profit"]
    counts, edges = np.histogram(profit, bins=24)
    return {
        "mean": float(profit.mean()),
        "p5": float(np.percentile(profit, 5)),
        "p95": float(np.percentile(profit, 95)),
        "loss_prob": float((profit < 0).mean()),
        "histogram": counts.tolist(),
        "bins": edges.round(2).tolist(),
    }
