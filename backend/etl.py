"""Gerçek verileri dış kaynaklardan çekip data/kds.db'ye yazar.

Kaynaklar:
- UN Comtrade (anahtarsız önizleme API'si): ülkelerin ürün bazında ithalatı (Dünya'dan ve Türkiye'den)
- Dünya Bankası API: kişi başı GSYH, nüfus, internet kullanımı, lojistik performans endeksi (LPI)
- TCMB günlük kur XML'i: USD/TRY

Çalıştırma:  python etl.py        (yaklaşık 2 dakika sürer, Comtrade hız sınırı yüzünden)
"""
import sqlite3
import time
import xml.etree.ElementTree as ET
from pathlib import Path

import pandas as pd
import requests

DATA = Path(__file__).parent / "data"
STATIC = DATA / "static"
DB = DATA / "kds.db"

YEARS = range(2015, 2025)
TURKEY_M49 = 792
WB_INDICATORS = {
    "NY.GDP.PCAP.CD": "gdp_pc",
    "SP.POP.TOTL": "population",
    "IT.NET.USER.ZS": "internet_pct",
    "LP.LPI.OVRL.XQ": "lpi",
}


def get_json(url, params=None, tries=5):
    for i in range(tries):
        try:
            r = requests.get(url, params=params, timeout=60)
        except (requests.Timeout, requests.ConnectionError) as e:
            print(f"  bağlantı hatası, tekrar deneniyor ({i + 1}/{tries}): {e.__class__.__name__}")
            time.sleep(3)
            continue
        if r.status_code == 429:  # Comtrade önizleme: saniyede ~1 istek
            time.sleep(3 + i * 2)
            continue
        r.raise_for_status()
        return r.json()
    raise RuntimeError(f"Hız sınırı aşılamadı: {url}")


def fetch_trade(countries, products):
    m49_to_iso = dict(zip(countries.m49, countries.iso3))
    reporters = ",".join(str(m) for m in countries.m49)
    codes = list(products.hs4) + ["TOTAL"]
    # Önizleme API'si istek başına 1 yıl ve 500 satır kabul ediyor (ülke × ürün × 2 ortak); ürünleri parçalara bölüyoruz.
    size = max(1, 500 // (len(countries) * 2))
    chunks = [codes[i : i + size] for i in range(0, len(codes), size)]
    rows = []
    for year in YEARS:
        for chunk in chunks:
            d = get_json(
                "https://comtradeapi.un.org/public/v1/preview/C/A/HS",
                {"reporterCode": reporters, "period": year, "cmdCode": ",".join(chunk),
                 "flowCode": "M", "partnerCode": f"0,{TURKEY_M49}"},
            )
            for x in d["data"]:
                rows.append({
                    "iso3": m49_to_iso[x["reporterCode"]],
                    "hs": x["cmdCode"],
                    "year": year,
                    "partner": "WLD" if x["partnerCode"] == 0 else "TUR",
                    "value_usd": x["primaryValue"],
                })
            print(f"  Comtrade {year} {chunk[0]}..: {len(d['data'])} satır")
            time.sleep(1.5)
    # Aynı kayıt birden fazla gelirse (farklı kıyaslama/mod alt kırılımları) en büyüğü toplam değerdir.
    return pd.DataFrame(rows).groupby(["iso3", "hs", "year", "partner"], as_index=False).value_usd.max()


def fetch_worldbank(countries):
    iso = ";".join(countries.iso3)
    out = pd.DataFrame({"iso3": countries.iso3})
    for code, col in WB_INDICATORS.items():
        d = get_json(f"https://api.worldbank.org/v2/country/{iso}/indicator/{code}",
                     {"format": "json", "mrnev": 1, "per_page": 100})
        vals = {x["countryiso3code"]: x["value"] for x in d[1]}
        out[col] = out.iso3.map(vals)
        print(f"  Dünya Bankası {code}: {len(vals)} ülke")
    return out


def fetch_usdtry(timeout=30):
    try:
        r = requests.get("https://www.tcmb.gov.tr/kurlar/today.xml", timeout=timeout)
        r.raise_for_status()
        cur = ET.fromstring(r.content).find(".//Currency[@CurrencyCode='USD']")
        return float(cur.find("ForexSelling").text), ET.fromstring(r.content).get("Date")
    except Exception as e:  # kur alınamazsa arayüzde elle girilir
        print("  TCMB kuru alınamadı:", e)
        return None, None


def main():
    countries = pd.read_csv(STATIC / "countries.csv")
    products = pd.read_csv(STATIC / "products.csv", dtype={"hs4": str})

    # Comtrade çekimi ~2 dk sürüyor; ham veri önbelleğe yazılır. Yenilemek için data/raw/comtrade.csv'yi silin.
    cache = DATA / "raw" / "comtrade.csv"
    if cache.exists():
        print("UN Comtrade verisi önbellekten okunuyor:", cache)
        trade = pd.read_csv(cache, dtype={"hs": str})
    else:
        print("UN Comtrade ticaret verisi çekiliyor...")
        trade = fetch_trade(countries, products)
        cache.parent.mkdir(exist_ok=True)
        trade.to_csv(cache, index=False)
    print("Dünya Bankası göstergeleri çekiliyor...")
    indicators = fetch_worldbank(countries)
    print("TCMB kuru çekiliyor...")
    rate, rate_date = fetch_usdtry()

    with sqlite3.connect(DB) as con:
        trade.to_sql("trade", con, if_exists="replace", index=False)
        indicators.to_sql("indicators", con, if_exists="replace", index=False)
        pd.DataFrame([{"key": "usd_try", "value": rate, "date": rate_date},
                      {"key": "etl_time", "value": None, "date": time.strftime("%Y-%m-%d %H:%M")}]
                     ).to_sql("meta", con, if_exists="replace", index=False)
    print(f"Bitti: {len(trade)} ticaret satırı, USD/TRY={rate} -> {DB}")


if __name__ == "__main__":
    main()
