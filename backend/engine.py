"""Karar motoru: veriyi yükler, modelleri kurar ve Ele -> Puanla -> Sırala akışını çalıştırır."""
import sqlite3
import threading
from functools import lru_cache
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler

from analysis import forecast, mcdm, profit, rules
from analysis.hs_match import HSMatcher
from analysis.trade_models import GravityModel, haversine_km, relative_market_share
from etl import fetch_usdtry

DATA = Path(__file__).parent / "data"
ISTANBUL = (41.01, 28.98)

# (anahtar, ad, fayda mı?, varsayılan ağırlık, açıklama)
CRITERIA = [
    ("market", "Pazar büyüklüğü", True, 0.15, "Ülkenin bu üründeki yıllık ithalatı (UN Comtrade, USD; sıralamada log ölçek)"),
    ("growth", "Talep büyümesi", True, 0.12, "Holt modeliyle tahmin edilen yıllık ithalat büyümesi"),
    ("rms", "Türkiye'nin rekabet gücü", True, 0.10, "Göreli pazar payı endeksi (>1 güçlü)"),
    ("potential", "Kullanılmamış potansiyel", True, 0.08, "Çekim modeline göre öngörülen - gerçekleşen TR ihracatı (USD; sıralamada log ölçek)"),
    ("profit", "Beklenen birim kâr", True, 0.18, "Monte Carlo ortalama birim kâr (USD)"),
    ("loss_prob", "Zarar olasılığı", False, 0.10, "Monte Carlo'da kârın negatif çıkma olasılığı"),
    ("lpi", "Lojistik performansı", True, 0.07, "Dünya Bankası LPI skoru (1-5)"),
    ("delivery_days", "Teslim süresi", False, 0.07, "Bölgeye göre ortalama teslim günü"),
    ("internet", "Dijital hazırlık", True, 0.05, "İnternet kullanan nüfus oranı (Dünya Bankası)"),
    ("mp_fit", "Pazaryeri uyumu", True, 0.08, "Türkçe satıcı desteği ve ürün tipine uygunluk"),
]
KEYS = [c[0] for c in CRITERIA]
LOG_KEYS = ["market", "potential"]
BENEFIT = [c[2] for c in CRITERIA]


class Engine:
    def __init__(self):
        s = DATA / "static"
        self.countries = pd.read_csv(s / "countries.csv").set_index("iso3", drop=False)
        self.zones = pd.read_csv(s / "shipping_zones.csv").set_index("zone")
        self.products = pd.read_csv(s / "products.csv", dtype={"hs4": str}).set_index("hs4", drop=False)
        self.marketplaces = pd.read_csv(s / "marketplaces.csv").set_index("id", drop=False)
        self.marketplaces["countries"] = self.marketplaces.countries.str.split(";")

        db = DATA / "kds.db"
        if not db.exists():
            raise RuntimeError("data/kds.db yok. Önce `python etl.py` çalıştırın.")
        with sqlite3.connect(db) as con:
            self.trade = pd.read_sql("select * from trade", con)
            ind = pd.read_sql("select * from indicators", con).set_index("iso3")
            meta = pd.read_sql("select * from meta", con).set_index("key")
        self.usd_try = meta.value.get("usd_try")
        self.usd_try_date = meta.date.get("usd_try")
        # Kur her açılışta TCMB'den canlı alınır (TCMB ~10 sn sürebildiği için arka planda);
        # gelene kadar ya da internet yoksa ETL'de kaydedilen kur kullanılır.
        threading.Thread(target=self._refresh_rate, daemon=True).start()
        self.etl_time = meta.date.get("etl_time")

        c = self.countries
        c["distance_km"] = haversine_km(ISTANBUL[0], ISTANBUL[1], c.lat, c.lon).round()
        c["agreement"] = (c.trade_agreement != "Yok").astype(int)
        c["delivery_days"] = c.zone.map(self.zones.delivery_days)
        for col in ind.columns:
            c[col] = ind[col]

        self.matcher = HSMatcher(self.products)

        self.rms = relative_market_share(self.trade).merge(
            c[["iso3", "distance_km", "agreement", "gdp_pc"]].reset_index(drop=True), on="iso3")
        self.gravity = GravityModel().fit(self.rms)
        self.rms["potential"] = self.gravity.potential(self.rms)
        self.rms = self.rms.set_index(["iso3", "hs"])

        self.clusters = self._cluster()

    def _refresh_rate(self):
        rate, rate_date = fetch_usdtry(timeout=20)
        if rate:
            self.usd_try, self.usd_try_date = rate, rate_date

    # ---------- Modeller ----------
    def _cluster(self):
        """Ülkeleri makro göstergelere göre K-Means ile kümeler; k, siluet skoruyla seçilir."""
        cols = ["gdp_pc", "internet_pct", "lpi", "distance_km"]
        df = self.countries[cols].copy()
        df = df.fillna(df.median())
        df["population"] = np.log(self.countries.population)
        X = StandardScaler().fit_transform(df)
        best = max(range(2, 6), key=lambda k: silhouette_score(X, KMeans(k, n_init=10, random_state=0).fit_predict(X)))
        labels = KMeans(best, n_init=10, random_state=0).fit_predict(X)
        sil = silhouette_score(X, labels)
        return {"k": best, "silhouette": round(float(sil), 3),
                "labels": dict(zip(self.countries.iso3, labels.astype(int).tolist()))}

    @lru_cache(maxsize=512)
    def demand(self, iso3, hs):
        s = self.trade[(self.trade.iso3 == iso3) & (self.trade.hs == hs) & (self.trade.partner == "WLD")]
        s = s.sort_values("year")
        tr = self.trade[(self.trade.iso3 == iso3) & (self.trade.hs == hs) & (self.trade.partner == "TUR")]
        f = forecast.forecast(s.year.tolist(), s.value_usd.tolist())
        return {
            "history": [{"year": int(y), "world": float(v),
                         "turkey": float(tr[tr.year == y].value_usd.sum())} for y, v in zip(s.year, s.value_usd)],
            **f,
        }

    # ---------- Karar akışı ----------
    def analyze(self, req):
        product = self.products.loc[req["hs"]]
        usd_try = req.get("usd_try") or self.usd_try
        cost_usd = req["unit_cost_try"] / usd_try
        weights = np.array([req.get("weights", {}).get(k, c[3]) for k, c in zip(KEYS, CRITERIA)], dtype=float)

        kept, eliminated = [], []
        for _, mp in self.marketplaces.iterrows():
            for iso3 in mp.countries:
                c = self.countries.loc[iso3]
                zone = self.zones.loc[c.zone]
                duty = c.duty_agri_pct if product.is_food else c.duty_ind_pct
                args = (c, zone, mp, duty, req["monthly_capacity"])
                det = profit.unit_profit(req["price_usd"], cost_usd, req["weight_kg"], *args)
                mc = profit.monte_carlo(req["price_usd"], req["unit_cost_try"], usd_try, req["weight_kg"], *args,
                                        risk=req.get("risk"))
                alt = {"country": c, "mp": mp, "expected_profit": mc["mean"]}
                out, reasons, warns = rules.evaluate(alt, product, req)
                row = {
                    "id": f"{iso3}-{mp.id}", "iso3": iso3, "country": c.name_tr, "marketplace": mp["name"],
                    "mp_id": mp.id, "breakdown": {k: float(v) for k, v in det.items()}, "monte_carlo": mc,
                    "warnings": warns,
                    "break_even_price": profit.break_even_price(cost_usd, req["weight_kg"], *args),
                }
                if out:
                    eliminated.append({**row, "reasons": reasons})
                    continue
                key = (iso3, req["hs"])
                r = self.rms.loc[key] if key in self.rms.index else None
                row["criteria"] = {
                    "market": float(r.WLD) if r is not None else np.nan,
                    "growth": self.demand(iso3, req["hs"])["growth"],
                    "rms": float(r.rms) if r is not None else np.nan,
                    "potential": float(r.potential) if r is not None else np.nan,
                    "profit": mc["mean"],
                    "loss_prob": mc["loss_prob"],
                    "lpi": c.lpi,
                    "delivery_days": float(c.delivery_days),
                    "internet": c.internet_pct,
                    "mp_fit": 1.0 + mp.tr_support + (1.0 if mp.handmade_only and req["handmade"] else 0.0),
                }
                kept.append(row)

        result = {"eliminated": eliminated, "ranking": [], "sensitivity": None, "usd_try": usd_try}
        if not kept:
            return result

        X = pd.DataFrame([k["criteria"] for k in kept])[KEYS]
        X = X.fillna(X.median()).fillna(0)  # eksik gösterge: diğer alternatiflerin medyanı
        # USD büyüklükleri birkaç kat farklı; log ile azalan marjinal fayda varsayılır, yoksa ABD tek başına baskın olur.
        X[LOG_KEYS] = np.log1p(X[LOG_KEYS].clip(lower=0))
        scores = mcdm.topsis(X.values, weights, BENEFIT)

        # Gerekçe için 0-1 arası min-max puan (maliyet kriterleri ters çevrilir)
        rng = (X.max() - X.min()).replace(0, 1)
        norm = (X - X.min()) / rng
        for j, b in enumerate(BENEFIT):
            if not b:
                norm.iloc[:, j] = 1 - norm.iloc[:, j]

        for i, k in enumerate(kept):
            k["score"] = float(scores[i])
            k["normalized"] = {key: float(norm.iloc[i][key]) for key in KEYS}
            k["reasons"] = self._reasons(norm.iloc[i], weights)
        order = np.argsort(-scores)
        result["ranking"] = [kept[i] for i in order]
        sens = mcdm.sensitivity(X.values, weights, BENEFIT)
        result["sensitivity"] = {
            "stability": sens["stability"],
            "base_top": kept[sens["base_top"]]["id"],
            "base_lead": sens["base_lead"],
            "criteria": [{"key": KEYS[c["criterion"]],
                          "runs": [{"factor": r["factor"], "top": kept[r["top"]]["id"], "lead": r["lead"]} for r in c["runs"]]}
                         for c in sens["criteria"]],
        }
        return result

    @staticmethod
    def _reasons(norm_row, weights):
        contrib = norm_row.values * weights
        names = {c[0]: c[1] for c in CRITERIA}
        strong = [names[KEYS[j]] for j in np.argsort(-contrib)[:3] if norm_row.iloc[j] >= 0.6]
        weak_idx = [j for j in np.argsort(norm_row.values) if weights[j] >= 0.08 and norm_row.iloc[j] <= 0.3]
        return {"strengths": strong, "weakness": names[KEYS[weak_idx[0]]] if weak_idx else None}
