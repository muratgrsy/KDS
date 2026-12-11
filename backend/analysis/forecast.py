"""Ülkenin ürün ithalatı için talep tahmini: sönümlü trendli Holt üstel düzeltme.

Yıllık seride mevsimsellik olmadığı için Holt (trend) modeli yeterli; sönümleme
kısa serilerde trendin aşırı uzamasını engeller. Son 2 yılı dışarıda bırakıp
tahmin ederek (backtest) MAPE hesaplanır: modelin bu seride ne kadar isabetli olduğunu gösterir.
"""
import warnings

import numpy as np
from statsmodels.tsa.holtwinters import ExponentialSmoothing

HORIZON = 2


def _fit_predict(y, steps):
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        model = ExponentialSmoothing(y, trend="add", damped_trend=True, initialization_method="estimated").fit()
    return np.maximum(model.forecast(steps), 0)


def forecast(years, values):
    """years/values: artan yıl sırasıyla gözlemler. Dönen: tahmin, yıllık büyüme, backtest MAPE."""
    y = np.asarray(values, dtype=float)
    if len(y) < 5 or y[-1] <= 0:
        # shortcut: çok kısa/boş seride tahmin yapılmaz, büyüme 0 kabul edilir; veri gelince model devreye girer.
        return {"forecast": [], "growth": 0.0, "mape": None}

    pred = _fit_predict(y, HORIZON)
    growth = (pred[-1] / y[-1]) ** (1 / HORIZON) - 1

    bt = _fit_predict(y[:-HORIZON], HORIZON)
    actual = y[-HORIZON:]
    mape = float(np.mean(np.abs(bt - actual) / np.where(actual == 0, 1, actual)))

    last = int(years[-1])
    return {
        "forecast": [{"year": last + i + 1, "value": float(v)} for i, v in enumerate(pred)],
        "growth": float(growth),
        "mape": mape,
    }
