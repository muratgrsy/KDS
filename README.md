# E-İhracat Hedef Pazar ve Pazaryeri Seçimi KDS

E-ihracata başlayan bir KOBİ için "hangi ülkede, hangi pazaryerinde satmalıyım?" kararını destekleyen karar destek sistemi.
Akış: **Ele** (kural tabanlı uzman sistem) → **Puanla** (gerçek veriden hesaplanan 10 kriter) → **Sırala** (TOPSIS + duyarlılık analizi).

## Kurulum ve çalıştırma

Gerekenler: Python 3.12, Node 20+.

```bash
cd backend
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\python etl.py          # gerçek verileri çeker (~2 dk), data/kds.db oluşur
.venv\Scripts\python -m uvicorn main:app --port 8000
```

Ayrı bir terminalde:

```bash
cd frontend
npm install
npm run dev                          # http://localhost:5173
```

Testler: `cd backend && .venv\Scripts\python -m pytest -q`

## Mimari

| Katman | İçerik |
|---|---|
| Veri yönetimi | `backend/etl.py` → SQLite (`data/kds.db`); statik referans tablolar `data/static/*.csv` |
| Model yönetimi | `backend/analysis/` modelleri, `backend/engine.py` karar akışı, `backend/main.py` REST API |
| Kullanıcı arayüzü | `frontend/` React + Vite + Recharts |

## Algoritmalar

| Modül | Yöntem | Dosya |
|---|---|---|
| Ürün → HS kodu | TF-IDF (karakter 3–5 gram, Türkçe eklere dayanıklı) + kosinüs benzerliği | `analysis/hs_match.py` |
| Eleme | Kural tabanlı uzman sistem (EĞER–İSE) | `analysis/rules.py` |
| Talep tahmini | Sönümlü trendli Holt üstel düzeltme, geriye dönük test (MAPE) | `analysis/forecast.py` |
| Rekabet gücü | Göreli pazar payı (Balassa tipi) | `analysis/trade_models.py` |
| Ticaret potansiyeli | Çekim (gravity) modeli, EKK regresyonu | `analysis/trade_models.py` |
| Ülke segmentasyonu | K-Means, k siluet skoruyla seçilir | `engine.py` |
| Kârlılık ve risk | Birim kâr dökümü + Monte Carlo (kur, kargo, fiyat belirsizliği) | `analysis/profit.py` |
| Sıralama | AHP (ağırlık, tutarlılık oranı), TOPSIS, duyarlılık analizi | `analysis/mcdm.py` |

## Arayüz

Her bölümün ayrıntılı anlatımı için: [docs/SITE_REHBERI.md](docs/SITE_REHBERI.md). Her kutu, grafik ve tablonun ne gösterdiği, verisinin nereden geldiği ve "ne olursa" durumları için: [docs/PROJE_RAPORU.md](docs/PROJE_RAPORU.md)

- **Ne olursa? / Rota karşılaştırma / Kayıtlı senaryolar:** fiyat-maliyet-kur sürgüleri ve başabaş fiyatı; iki rotanın yan yana kıyası; denemelerin kaydedilip karşılaştırılması.
- **Öneri şeridi:** birinci rota, beklenen kâr, zarar olasılığı ve sonraki seçenekler; "Raporu yazdır / PDF" gerekçeli A4 rapor üretir.
- **Harita:** ülkeler en iyi rotalarının skoruna göre renklenir; İstanbul'dan seçili ülkeye rota çizilir, ülkeye tıklamak rotayı seçer.
- **Kriter ağırlıkları:** doğrudan kaydırıcılar veya AHP ikili karşılaştırma (45 çift, canlı tutarlılık oranı; CR ≥ 0,10 ise uygulanamaz). Ağırlık değişince sıralama anında yeniden hesaplanır.
- **Sekmeler:** Elenenler (kurala göre gruplu), Duyarlılık analizi (tornado grafiği + tablo), Modeller ve veri.
- **Detay paneli:** neden bu sırada, kural uyarıları, talep tahmini grafiği, birim kâr dökümü, Monte Carlo dağılımı, kriter puanları.

## Veri

- **Gerçek veri:** UN Comtrade ithalat istatistikleri 2015–2024 (20 ülke × 161 ürün, Dünya'dan ve Türkiye'den; 11 pazaryeriyle 63 rota), Dünya Bankası göstergeleri (kişi başı GSYH, nüfus, internet kullanımı, LPI), TCMB USD/TRY kuru.
- **Yaklaşık statik değerler** (`data/static`): pazaryeri komisyonları, kargo bölge ücretleri, KDV ve gümrük oranları. Raporda yaklaşık olduklarını belirtin; ABD gümrük oranları 2025'ten beri sık değiştiği için doğrulanmalıdır. Kaufland, Cdiscount, eMAG ve Walmart'ın Türkiye'den satıcı kabulü ve ücretleri de başvuru öncesi kontrol edilmelidir.
- Comtrade verisini yenilemek için `data/raw/comtrade.csv` dosyasını silip `etl.py`'yi tekrar çalıştırın.

## Yayına alma

Kökteki `Dockerfile` arayüzü derler ve FastAPI ile birlikte tek serviste sunar (`/` site, `/api` API). `render.yaml` ile Render'da ücretsiz yayınlanır: Render → New → Blueprint → bu repo. Render `main` dalını izler; develop → main PR'ı birleşince site kendiliğinden güncellenir. Ücretsiz planda 15 dk hareketsizlikten sonra servis uyur, ilk açılış ~1 dk sürebilir.

Localde denemek için: `docker build -t kds . && docker run -p 8000:8000 kds`
