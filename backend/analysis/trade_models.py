"""Türkiye'nin rekabet gücü (RMS endeksi) ve çekim (gravity) modeli ile kullanılmamış ihracat potansiyeli."""
import numpy as np
import pandas as pd
import statsmodels.api as sm


def relative_market_share(trade: pd.DataFrame) -> pd.DataFrame:
    """Balassa tipi göreli pazar payı: (TR'nin ürün payı) / (TR'nin toplam ithalattaki payı).

    > 1 ise Türkiye o ülkede bu üründe ortalamasından güçlü demektir.
    Her ülke için toplam ithalatı raporlanmış en son yıl kullanılır (ülkeler veriyi farklı gecikmeyle bildiriyor).
    """
    t = trade.pivot_table(index=["iso3", "year", "hs"], columns="partner", values="value_usd").fillna(0)
    t["share"] = t.TUR / t.WLD.replace(0, np.nan)
    total = t.xs("TOTAL", level="hs")
    latest = total[total.WLD > 0].reset_index().groupby("iso3").year.max()
    t = t.reset_index()
    t = t[t.year == t.iso3.map(latest)]
    total_share = t[t.hs == "TOTAL"].set_index("iso3").share
    t = t[t.hs != "TOTAL"].copy()
    t["rms"] = t.share / t.iso3.map(total_share)
    return t[["iso3", "year", "hs", "WLD", "TUR", "share", "rms"]]


class GravityModel:
    """ln(TR'den ithalat) = b0 + b1 ln(ülkenin toplam ürün ithalatı) + b2 ln(mesafe) + b3 Gümrük Birliği/STA + b4 ln(kişi başı GSYH)

    Tüm ülke-ürün çiftleri üzerinde EKK (OLS). Modelin öngördüğü değer gerçekleşenden
    büyükse fark "kullanılmamış potansiyel"dir.
    """

    def fit(self, df: pd.DataFrame):
        # df sütunları: WLD, TUR, distance_km, agreement (0/1), gdp_pc
        d = df[(df.WLD > 0)].copy()
        X = self._design(d)
        self.model = sm.OLS(np.log1p(d.TUR), X).fit()
        return self

    def _design(self, d):
        return sm.add_constant(pd.DataFrame({
            "ln_market": np.log(d.WLD),
            "ln_distance": np.log(d.distance_km),
            "agreement": d.agreement,
            "ln_gdp_pc": np.log(d.gdp_pc),
        }), has_constant="add")

    def potential(self, df: pd.DataFrame) -> pd.Series:
        """Gerçekleşen / öngörülen oranı yerine, öngörülen - gerçekleşen farkını (USD) döner."""
        pred = np.expm1(self.model.predict(self._design(df)))
        return (pred - df.TUR).clip(lower=0)

    def summary(self):
        return {
            "r2": round(float(self.model.rsquared), 3),
            "n": int(self.model.nobs),
            "coef": {k: round(float(v), 3) for k, v in self.model.params.items()},
            "pvalues": {k: round(float(v), 4) for k, v in self.model.pvalues.items()},
        }


def haversine_km(lat1, lon1, lat2, lon2):
    lat1, lon1, lat2, lon2 = map(np.radians, (lat1, lon1, lat2, lon2))
    a = np.sin((lat2 - lat1) / 2) ** 2 + np.cos(lat1) * np.cos(lat2) * np.sin((lon2 - lon1) / 2) ** 2
    return 6371 * 2 * np.arcsin(np.sqrt(a))
