"""Eleme aşaması: kural tabanlı uzman sistem (EĞER ... İSE ...).

Her kural bir alternatifi (ülke + pazaryeri) ya ELER ya da UYARI ekler; gerekçe metni rapora girer.
"""

FOOD_REG = {
    "USA": "ABD'ye gıda ihracatı için FDA tesis kaydı ve önceden bildirim (Prior Notice) gerekir.",
    "CAN": "Kanada'ya gıda ihracatı için CFIA Safe Food for Canadians lisansı gerekir.",
    "JPN": "Japonya'ya gıda ihracatında ithalatçı üzerinden MHLW gıda bildirimi gerekir.",
    "SAU": "Suudi Arabistan'a gıda ihracatı için SFDA kaydı gerekir.",
    "ARE": "BAE'ye gıda ihracatı için ürün kaydı (ZAD/belediye) gerekir.",
    "GBR": "Birleşik Krallık'a gıda ihracatında sağlık sertifikası ve UK etiketleme kuralları geçerlidir.",
    "AUS": "Avustralya'ya gıda ihracatı Imported Food Inspection Scheme denetimine ve sıkı biyogüvenlik kurallarına tabidir.",
    "QAT": "Katar'a gıda ihracatında Sağlık Bakanlığı ürün kaydı ve helal sertifikası istenir.",
    "KWT": "Kuveyt'e gıda ihracatında Gıda ve Beslenme Kurumu ürün kaydı ve helal sertifikası istenir.",
    "AZE": "Azerbaycan'a gıda ihracatında AGTA (Gıda Güvenliği Ajansı) uygunluk belgesi gerekir.",
}
COSMETIC_HS = {"3303", "3304", "3305", "3306", "3307", "3401"}
TOY_HS = {"9503", "9504", "9505"}
# Elektrikli/elektronik ürünler: 84-85. fasılların tüketici ürünleri
ELECTRIC_HS = {"8414", "8415", "8418", "8450", "8467", "8471", "8473", "8504", "8507", "8509", "8510", "8516",
               "8517", "8518", "8523", "8525", "8528", "8536", "8539", "8544"}


def evaluate(alt, product, user):
    """alt: ülke+pazaryeri satırı; product: ürün satırı; user: kullanıcı girdileri.
    Dönen: (elendi_mi, [gerekçeler], [uyarılar])."""
    reasons, warnings = [], []
    mp, c = alt["mp"], alt["country"]

    if mp["handmade_only"] and not user["handmade"]:
        reasons.append(f"{mp['name']} yalnızca el yapımı/vintage ürünleri kabul eder.")
    if product["is_food"] and not mp["allows_food"]:
        reasons.append(f"{mp['name']} gıda ürünlerinin satışına izin vermez veya ciddi kısıtlar.")
    if mp["monthly_fee_usd"] > 0.3 * user["monthly_budget_usd"]:
        reasons.append(f"{mp['name']} aylık ücreti ({mp['monthly_fee_usd']:.0f} USD) bütçenin %30'unu aşıyor.")
    if alt["expected_profit"] <= 0:
        reasons.append(f"Beklenen birim kâr negatif ({alt['expected_profit']:.2f} USD): bu fiyatla zarar edilir.".replace(".", ",", 1))

    if product["is_food"] and c["iso3"] in FOOD_REG:
        warnings.append(FOOD_REG[c["iso3"]])
    is_eu = c["trade_agreement"] == "AB Gümrük Birliği"  # kargo bölgesi "AB" Birleşik Krallık'ı da içerir
    if product["is_food"] and is_eu:
        warnings.append("AB'ye gıda ihracatında sağlık sertifikası ve AB gıda etiketleme kuralları geçerlidir.")
    if product["hs4"] in COSMETIC_HS and is_eu:
        warnings.append("AB'de kozmetik ürünler CPNP portalına bildirilmeli ve AB'de bir sorumlu kişi atanmalıdır.")
    if product["hs4"] in ELECTRIC_HS:
        if is_eu or c["iso3"] == "GBR":
            warnings.append("Elektrikli/elektronik ürünlerde CE (Birleşik Krallık'ta UKCA) işareti ve atık elektronik (WEEE) kaydı gerekir.")
        elif c["iso3"] in ("USA", "CAN"):
            warnings.append("Elektronik ürünlerde FCC/ISED uygunluğu ve elektrik güvenliği sertifikası istenir.")
    if product["hs4"] in TOY_HS:
        if is_eu or c["iso3"] == "GBR":
            warnings.append("Oyuncaklarda CE işareti ve EN 71 güvenlik testleri zorunludur.")
        elif c["iso3"] == "USA":
            warnings.append("ABD'de oyuncaklar için CPSC uyumluluğu ve çocuk ürünü sertifikası (CPC) gerekir.")
    if c["lang"] not in user["languages"] and "en" not in user["languages"] and not mp["tr_support"]:
        warnings.append(f"Müşteri desteği için {c['lang'].upper()} veya İngilizce dil desteği gerekecek.")
    if c["iso3"] == "USA":
        warnings.append("ABD gümrük vergileri 2025'ten beri sık değişiyor; gümrük oranını güncel tarifeyle doğrulayın.")

    return bool(reasons), reasons, warnings
