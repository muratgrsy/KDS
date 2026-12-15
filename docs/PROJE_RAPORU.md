# E-İhracat Pusulası: Proje Anlatım Raporu

> Bu rapor, projeyi sunarken ya da soru cevaplarken elinizin altında olsun diye hazırlandı. Sistemin ne yaptığı, ekranda gördüğünüz her verinin nereden geldiği, hangi algoritmanın nerede çalıştığı ve "şu olursa ne olur?" sorularının cevapları burada. Ekranların tek tek anlatımı için ayrıca [SITE_REHBERI.md](SITE_REHBERI.md) dosyasına bakabilirsiniz.

---

## 1. Tek paragrafta proje

E-ihracata başlamak isteyen küçük bir işletme şu soruyu sorar: **"Ürünümü hangi ülkede, hangi pazaryerinde satmalıyım?"** E-İhracat Pusulası bu soruya veriye dayalı ve gerekçeli bir cevap veren bir **Karar Destek Sistemi (KDS)**'dir.

- **Kullanıcının girdiği bilgiler:** ürün, satış fiyatı, maliyet, ağırlık, üretim kapasitesi, bütçe ve konuşulan diller.
- **Sistemin yaptığı:** **20 ülke × 11 pazaryeri = 63 satış rotasını** inceler. Uymayanları kurallarla eler, kalanları **10 kritere** göre ölçer ve **TOPSIS** ile sıralar. Kriterlerin önemini kullanıcı belirler; ister hazır profillerden, ister kaydırıcılarla, isterse **AHP** ile.
- **Sonuç:** "Şu ülkede şu pazaryerinde satın" önerisi; nedenleri, kâr dökümü, risk analizi, talep tahmini ve önerinin ne kadar sağlam olduğuyla birlikte.

Sistem kararı kendisi vermez, **karar vericiyi destekler.** Son karar her zaman kullanıcıdadır. Ağırlıklar, ne olursa simülasyonu ve rota karşılaştırma bu yüzden var.

---

## 2. Sistem neden bir KDS? (Ders kavramlarıyla eşleştirme)

Klasik KDS'nin üç bileşeni projede birebir karşılık bulur:

| KDS bileşeni | Projedeki karşılığı | Dosya |
|---|---|---|
| **Veri yönetimi** | UN Comtrade, Dünya Bankası ve TCMB'den veri çeken ETL; SQLite veritabanı; statik tablolar (ülke, pazaryeri, kargo, ürün) | `backend/etl.py`, `backend/data/` |
| **Model yönetimi** | TF-IDF eşleştirme, kural motoru, kâr modeli, Monte Carlo, Holt tahmini, RMS, çekim modeli, K-Means, AHP, TOPSIS, duyarlılık analizi | `backend/analysis/`, `backend/engine.py` |
| **Diyalog (kullanıcı arayüzü) yönetimi** | React arayüzü: 3 adımlı form, sonuç ekranı, grafikler, harita, simülasyon | `frontend/src/` |

Problem tipi **yarı yapılandırılmış** bir karardır. Hesaplanabilen kısımlar (kâr, talep, risk) modelle çözülür. Öznel kısım (neyin daha önemli olduğu) kullanıcıya bırakılır: ağırlıklar ve AHP.

---

## 3. Mimari: istek nasıl akıyor?

```
Kullanıcı (tarayıcı)
   │  form bilgileri
   ▼
React arayüzü (Vite)  ──HTTP/JSON──►  FastAPI sunucusu (Python)
                                          │
                                          ├─ Engine: açılışta veriyi yükler, modelleri bir kez kurar
                                          │     (çekim modeli, RMS, K-Means, TF-IDF)
                                          │
                                          └─ /api/analyze: her istekte
                                                Ele (kurallar) → Puanla (10 kriter) → Sırala (TOPSIS)
                                                + Monte Carlo + başabaş + duyarlılık
   ▲                                      │
   └──────────── sonuç JSON ◄─────────────┘
```

**Önemli ayrıntı:** Veri internetten **analiz sırasında çekilmez.** `etl.py` bir kez çalıştırılır, veriyi indirip `kds.db` dosyasına yazar. Sunucu açılırken bu dosyayı okur. Bu yüzden analiz 1–2 saniyede biter ve internet olmadan da çalışır.

**API uç noktaları:**

| Uç nokta | Ne döner | Arayüzde nerede kullanılır |
|---|---|---|
| `GET /api/meta` | Ülkeler, pazaryerleri, 161 ürün, kriterler, kur, model özetleri | Sayfa açılışı; "Yöntem ve veri" sekmesi |
| `GET /api/match?q=` | Yazılan ürüne en yakın HS kodları | Form 1. adım, ürün arama |
| `POST /api/analyze` | Sıralama, elenenler, kâr, risk, başabaş, duyarlılık | Sonuç ekranının tamamı |
| `GET /api/country/{iso3}?hs=` | Ülke-ürün talep geçmişi ve tahmini | Sağ paneldeki talep grafiği |
| `POST /api/ahp` | AHP ağırlıkları ve tutarlılık oranı | Öncelikler → ikili karşılaştırma |

---

## 4. Ekranda gördüğünüz veri nereden geliyor?

### 4.1 Gerçek veriler (internetten çekilen)

| Veri | Kaynak | Kapsam | Ekranda nerede |
|---|---|---|---|
| Ülkenin bir üründe dünyadan ithalatı (USD) | **UN Comtrade** API | 2015–2024, 20 ülke × 161 ürün | Pazar büyüklüğü kriteri, talep grafiğindeki mor çizgi |
| Ülkenin aynı üründe Türkiye'den ithalatı | **UN Comtrade** | Aynı kapsam | Talep grafiğindeki gri çizgi, rekabet gücü, kullanılmamış potansiyel |
| Ülkenin toplam ithalatı ve Türkiye'den toplam ithalatı | **UN Comtrade** ("TOTAL" satırları) | 20 ülke | Rekabet gücü (RMS) hesabının paydası |
| Kişi başı GSYH, nüfus | **Dünya Bankası** API | 20 ülke | Çekim modeli, K-Means kümeleri |
| İnternet kullanan nüfus oranı | **Dünya Bankası** | 20 ülke | Dijital hazırlık kriteri |
| Lojistik Performans Endeksi (LPI) | **Dünya Bankası** | 20 ülke | Lojistik performansı kriteri |
| USD/TRY kuru | **TCMB** | Son kur (şu an 51,26) | Maliyetin dolara çevrilmesi, ne olursa kur sürgüsü |

Toplam **63.395 ticaret satırı** vardır ve her ürün için 20 ülkenin tamamında veri bulunur.

### 4.2 Statik (elle hazırlanmış, yaklaşık) tablolar

| Tablo | İçerik | Not |
|---|---|---|
| `countries.csv` | Ülke adı, koordinat, dil, **KDV oranı**, sanayi ve tarım gümrük oranı, ticaret anlaşması | Gümrük oranları ortalama/temsili değerlerdir; ABD oranları 2025'ten beri sık değişiyor |
| `marketplaces.csv` | 11 pazaryeri: komisyon %, adet başı ücret, aylık ücret, yalnızca el yapımı mı, gıda kabul ediyor mu, Türkçe satıcı desteği, satış yaptığı ülkeler | Yaklaşık değerler; başvuru öncesi doğrulanmalı |
| `shipping_zones.csv` | 6 kargo bölgesi: sabit ücret, kg başı ücret, teslim günü | Örneğin AB'ye 8 $ + 5 $/kg, 4 gün |
| `products.csv` | 161 ürün kategorisi (HS4 kodu), gıda olup olmadığı, arama kelimeleri | Arama kelimeleri Türkçe eşleştirme için |

**Sunumda söylenebilecek cümle:** "Talep, rekabet ve makro göstergeler resmi uluslararası kaynaklardan gelen gerçek veriler. Komisyon, kargo ve vergi oranları ise temsili statik değerler. Sistem bunları bir tablodan okuduğu için güncellemek tek bir dosyayı değiştirmek kadar kolay."

### 4.3 Kullanıcının girdiği veriler

Satış fiyatı (USD, KDV dahil), birim maliyet (TL), paketli ağırlık (kg), aylık kapasite (adet), aylık pazaryeri bütçesi (USD), destek dilleri, el yapımı mı.

---

## 5. Karar akışı adım adım

Örnek: **seramik kupa**, 35 $ satış fiyatı, 250 TL maliyet.

**Adım 0: Ürünün tanınması**
- Kullanıcı "el yapımı seramik kupa" yazar.
- **TF-IDF** bunu **HS 6912 "Seramik sofra ve mutfak eşyası"** kategorisine eşler (uyum %51).

**Adım 1: Rotaların oluşturulması**
- Her pazaryeri, satış yaptığı her ülkeyle eşleşir.
- Örnek: Amazon 15 ülkede satıyor, bu 15 rota demek. Toplamda **63 rota** çıkar.

**Adım 2: Her rota için kâr ve risk**
- **Birim kâr modeli** fiyattan KDV, komisyon, kargo, gümrük, aylık ücret payı ve maliyeti düşer.
- **Monte Carlo** kur, kargo ve fiyat dalgalanmasıyla **5.000 senaryo** hesaplar.
- **Başabaş fiyatı** hesaplanır.

**Adım 3: Ele (kural tabanlı uzman sistem)**
- 4 eleme kuralı uygulanır (bkz. 6.2). Seramik örneğinde **4 rota** elenir.
- Kalan rotalara izin ve sertifika **uyarıları** eklenir.

**Adım 4: Puanla**
- Kalan her rota için 10 kriter hesaplanır: Comtrade'den pazar büyüklüğü, Holt'tan büyüme, RMS, çekim modelinden potansiyel, Monte Carlo'dan kâr ve risk, Dünya Bankası'ndan LPI ve internet, kargo tablosundan teslim süresi, pazaryeri tablosundan uyum.
- Eksik değerler diğer rotaların medyanıyla doldurulur.
- Pazar büyüklüğü ve potansiyel **logaritmik** ölçeğe alınır.

**Adım 5: Sırala**
- **TOPSIS**, kullanıcının ağırlıklarıyla her rotaya 0–1 arası bir "uygunluk puanı" verir.
- Örnekte birinci: **Katar · Trendyol Global**, puan 0,76, adet başına **$10,08** kâr, zarar riski %0.

**Adım 6: Sağlamlık**
- **Duyarlılık analizi** her kriterin ağırlığını 5 farklı çarpanla değiştirir (10 × 5 = 50 deneme).
- Birincinin kaç denemede birinci kaldığı ölçülür. Örnekte **%90** çıkar ve "Önerinin sağlamlığı" olarak gösterilir.

**Adım 7: Gerekçe**
- Her kriter 0–1 arasına çekilir (min-max) ve ağırlıkla çarpılır.
- En çok katkı veren 3 kriter "Öne çıkan yanlar" olarak, en zayıf kriter "zayıf yan" olarak yazılır.

---

## 6. Algoritmalar: hangisi nerede, neden?

### Özet tablo

| # | Algoritma / Yöntem | Ne için | Nerede çalışır | Ekranda nerede görünür |
|---|---|---|---|---|
| 1 | **TF-IDF + kosinüs benzerliği** (karakter n-gram) | Serbest metni HS koduna eşlemek | `hs_match.py` | Form 1. adım, "uyum %77" |
| 2 | **Kural tabanlı uzman sistem** (EĞER–İSE) | Uygun olmayan rotaları elemek, uyarı vermek | `rules.py` | "Elenen rotalar" sekmesi, "Dikkat etmeniz gerekenler" |
| 3 | **Birim kâr modeli** (deterministik) | Bir adetten kalan net kâr | `profit.py` | Sağ panel, kâr dökümü |
| 4 | **Monte Carlo simülasyonu** | Kur, kargo ve fiyat belirsizliğinde kâr dağılımı | `profit.py` | Zarar riski, %90 aralık, histogram |
| 5 | **Başabaş analizi** | Zarar etmemek için gereken en düşük fiyat | `profit.py` | "Ne olursa?" kartı |
| 6 | **Holt üstel düzeltme** (sönümlü trend) | 2 yıllık talep tahmini ve büyüme | `forecast.py` | Talep grafiği, talep büyümesi kriteri |
| 7 | **Göreli Pazar Payı (RMS, Balassa tipi)** | Türkiye'nin o ülkede o üründeki rekabet gücü | `trade_models.py` | Rekabet gücü kriteri |
| 8 | **Çekim (gravity) modeli, EKK regresyonu** | Türkiye'nin "olması gereken" ihracatı ve kullanılmamış potansiyel | `trade_models.py` | Kullanılmamış potansiyel kriteri, "Yöntem ve veri"deki katsayılar |
| 9 | **K-Means kümeleme** + siluet skoru | Ülkeleri makro benzerliğe göre gruplamak | `engine.py` | "Yöntem ve veri" sekmesi (bilgi amaçlı) |
| 10 | **Min-max ve log normalizasyon** | Farklı birimdeki kriterleri karşılaştırılabilir yapmak | `engine.py` | Kriter karnesi, radar grafikleri |
| 11 | **AHP** (özvektör, Saaty) | Kriter ağırlıklarını ikili karşılaştırmadan türetmek | `mcdm.py` | Öncelikler → ikili karşılaştırma, CR değeri |
| 12 | **TOPSIS** | Rotaları sıralamak | `mcdm.py` | Uygunluk puanı, tüm sıralama |
| 13 | **Duyarlılık analizi** | Önerinin ağırlık değişimlerine dayanıklılığı | `mcdm.py` | Sağlamlık %, tornado grafiği, duyarlılık tablosu |

### 6.1 TF-IDF ile ürün eşleştirme
- **Sorun:** Kullanıcı "kot pantolon" yazar ama gümrük sisteminde bunun adı "HS 6203". Kullanıcının kodu bilmesi beklenemez.
- **Çözüm:** Her kategorinin adı ve arama kelimeleri bir belge sayılır. Metin kelime yerine **3–5 harflik parçalara** (karakter n-gram) bölünür. Böylece Türkçe ekler sorun olmaz: "kupalar", "kupası" ve "kupa" ortak parçalar taşır.
- Yazılan metinle her kategori arasında **kosinüs benzerliği** hesaplanır ve en yüksek 3 kategori önerilir.
- **Bağlantı:** İçerik tabanlı öneri sistemlerinin mantığıdır.

### 6.2 Kural tabanlı eleme (uzman sistem)

**Eleme kuralları (biri bile tutarsa rota elenir):**
1. EĞER pazaryeri yalnızca el yapımı kabul ediyorsa (Etsy) VE ürün el yapımı değilse → **ELE**
2. EĞER ürün gıdaysa VE pazaryeri gıda kabul etmiyorsa → **ELE**
3. EĞER pazaryerinin aylık ücreti bütçenin %30'unu aşıyorsa → **ELE**
4. EĞER Monte Carlo ortalama kârı ≤ 0 ise → **ELE** ("bu fiyatla zarar edilir")

**Uyarı kuralları (rota elenmez, uyarı eklenir):**
- **Gıda:** ABD'de FDA, Kanada'da CFIA, Suudi Arabistan'da SFDA, Japonya'da MHLW kaydı; Körfez ülkelerinde helal sertifikası; AB sağlık sertifikası.
- **Kozmetik:** AB'de CPNP bildirimi.
- **Elektronik:** AB'de CE ve WEEE, İngiltere'de UKCA, ABD ve Kanada'da FCC.
- **Oyuncak:** AB'de EN 71, ABD'de CPSC.
- **Dil:** Ülke dili ve İngilizce bilinmiyorsa ve pazaryerinin Türkçe desteği yoksa uyarı verilir.
- **ABD:** Gümrük oranları değişken olduğu için doğrulama uyarısı verilir.

### 6.3 Birim kâr modeli

```
Net fiyat   = Satış fiyatı / (1 + KDV)
Komisyon    = Satış fiyatı × komisyon % + adet başı ücret
Kargo       = bölge sabit ücreti + kg ücreti × ağırlık
Gümrük      = (maliyet + kargo) × gümrük %          ← CIF mantığı
Aylık pay   = pazaryeri aylık ücreti / aylık kapasite
Kâr         = Net fiyat − Komisyon − Kargo − Gümrük − Aylık pay − Maliyet
```

Maliyet TL girilir ve kurla dolara çevrilir. Gıda ürünlerinde tarım gümrük oranı, diğerlerinde sanayi oranı kullanılır.

### 6.4 Monte Carlo risk analizi
Gerçek hayatta kur, kargo ücreti ve satış fiyatı sabit kalmaz. Sistem 5.000 senaryo üretir:
- **Kur:** log-normal, ±%10 oynaklık
- **Kargo:** normal dağılım, ±%15
- **Satış fiyatı:** normal dağılım, ±%8 (indirim ve kampanya etkisi)

Her senaryoda kâr hesaplanır ve şunlar raporlanır:
- **Ortalama kâr** (sıralamada kullanılan kâr budur)
- **%90 aralık** (5. ve 95. yüzdelik)
- **Zarar olasılığı** (kârın negatif çıktığı senaryoların oranı)

Sabit tohum (seed = 42) kullanıldığı için aynı girdi her seferinde aynı sonucu verir.

### 6.5 Başabaş fiyatı
Kâr, fiyatla doğrusal ilişkilidir: `kâr = fiyat × (1/(1+KDV) − komisyon%) − sabit giderler`. Bunu sıfıra eşitleyip çözünce başabaş fiyatı bulunur. "Ne olursa?" kartında "satış fiyatı en az $X olmalı" cümlesi buradan gelir.

### 6.6 Holt üstel düzeltme ile talep tahmini
- Her ülke-ürün çifti için 2015–2024 yıllık ithalat serisine **sönümlü trendli Holt** modeli uygulanır. Yıllık veride mevsimsellik olmadığı için trendli model yeterlidir; sönümleme trendin sonsuza uzamasını engeller.
- **Çıktılar:** gelecek 2 yılın tahmini (grafikte turkuaz kesikli çizgi) ve yıllık büyüme oranı (talep büyümesi kriteri).
- **Doğruluk:** Son 2 yıl dışarıda bırakılıp tahmin edilir ve gerçekle karşılaştırılır. Bu **MAPE** değeri grafiğin altında "geriye dönük test hatası" olarak yazar.
- 5 yıldan kısa ya da boş seride tahmin yapılmaz, büyüme 0 kabul edilir.

### 6.7 Göreli Pazar Payı (RMS)
```
RMS = (Türkiye'nin o ülkedeki bu ürün payı) / (Türkiye'nin o ülkenin toplam ithalatındaki payı)
```
- **RMS > 1:** Türkiye bu üründe o ülkede ortalamasından güçlüdür; zaten tanınan bir tedarikçidir.
- Her ülkenin en güncel verili yılı kullanılır, çünkü ülkeler veriyi farklı gecikmelerle bildiriyor.

### 6.8 Çekim (gravity) modeli
Uluslararası ticaretin "fizik yasası": iki ülke arasındaki ticaret, ekonomik büyüklükle artar, mesafeyle azalır.
```
ln(TR'den ithalat) = b0 + b1·ln(ülkenin ürün ithalatı) + b2·ln(mesafe) + b3·(ticaret anlaşması) + b4·ln(kişi başı GSYH)
```
- Tüm ülke-ürün çiftleri üzerinden **EKK (OLS)** ile tahmin edilir (n = 3.220).
- **Güncel sonuçlar:** R² = 0,341. Pazar büyüklüğü katsayısı +1,03 (anlamlı), mesafe katsayısı −1,06 (anlamlı, teoriyle uyumlu). Ticaret anlaşması katsayısı anlamsızdır (p = 0,28). Bunun nedeni muhtemelen AB ülkelerinin hepsinin aynı anlaşmada olması; değişken yeterince ayırt edici değil.
- **Kullanılmamış potansiyel** = modelin öngördüğü − gerçekleşen Türkiye ihracatı. Fark büyükse "burada Türkiye olması gerekenden az satıyor, fırsat var" denir.

### 6.9 K-Means kümeleme
- Ülkeler kişi başı GSYH, internet, LPI, mesafe ve nüfusa göre standartlaştırılıp kümelenir. Küme sayısı **siluet skoruyla** seçilir; şu an k = 4, siluet = 0,264.
- **Dürüst not:** Kümeler sıralamaya girmez; yalnızca "Yöntem ve veri" sekmesinde ülkelerin hangi gruba düştüğünü göstermek için hesaplanır. Soru gelirse: "Keşifsel analiz amaçlı; benzer pazarları görmeye yarıyor" deyin.

### 6.10 AHP (Analitik Hiyerarşi Süreci)
- **Sorun:** Kullanıcıya "kâra 0,18 ağırlık ver" demek zordur. İnsanlar "kâr, riskten biraz daha önemli" gibi göreli yargılarda daha iyidir.
- **Çözüm:** 10 kriter için **45 ikili karşılaştırma** yapılır (Saaty 1–9 ölçeği). Karşılaştırma matrisinin **en büyük özdeğerine ait özvektör** ağırlıkları verir.
- **Tutarlılık oranı:** `CR = CI / RI`, burada `CI = (λmax − n)/(n − 1)` ve n = 10 için RI = 1,49.
  - **CR < 0,10:** Karşılaştırmalar tutarlıdır ve "Ağırlıkları uygula" düğmesi açılır.
  - **CR ≥ 0,10:** Düğme kapalı kalır. Örnek bir çelişki: A > B, B > C ama C > A.

### 6.11 TOPSIS
**Fikir:** En iyi rota, ideal çözüme en yakın ve en kötü çözüme en uzak olandır.

**Adımlar:**
1. Karar matrisi kurulur: satırlar rotalar, sütunlar 10 kriter.
2. Her sütun vektör normalizasyonuyla ölçeklenir: `r = x / √Σx²`.
3. Ağırlıklar çarpılır. Ağırlıklar toplamı 1'e normalize edilir, bu yüzden kaydırıcıların toplamı tutmak zorunda değildir.
4. **İdeal çözüm:** her kriterin en iyi değeri. Fayda kriterlerinde en büyük, maliyet kriterlerinde (zarar olasılığı, teslim süresi) en küçük değer alınır. **Anti-ideal** bunun tersidir.
5. Her rotanın ideale (D⁺) ve anti-ideale (D⁻) uzaklığı hesaplanır.
6. **Yakınlık katsayısı** = D⁻ / (D⁺ + D⁻). Değer 0–1 arasındadır; ekrandaki "uygunluk puanı" budur.

**Neden TOPSIS?**
- Hem fayda hem maliyet kriterlerini birlikte ele alır.
- Hesaplaması şeffaftır.
- Tek bir sayı üretir, sıralama ve grafiğe çok uygundur.
- AHP ile çok yaygın kullanılan bir ikilidir: AHP ağırlık, TOPSIS sıralama.

### 6.12 VIKOR ve diğer ÇKKV yöntemleri
**VIKOR projede kullanılmıyor.** PROMETHEE, ELECTRE ve entropi ağırlıklandırma da kullanılmıyor. Sıralamada yalnızca **TOPSIS**, ağırlıklandırmada **AHP** (ve doğrudan ağırlık) var.

Hoca sorarsa şu cevap verilebilir: "VIKOR da ideal çözüme yakınlık mantığıyla çalışır ama 'uzlaşık çözüm' üretir ve v parametresi ister. Biz kullanıcının kolay yorumlayacağı tek bir 0–1 puan istediğimiz için TOPSIS'i seçtik. Sonucun yönteme bağlı olup olmadığını görmek için VIKOR ikinci bir yöntem olarak eklenebilir ve iki sıralama karşılaştırılabilir."

İstenirse VIKOR'u eklemek kolaydır: `mcdm.py`'ye bir fonksiyon ve arayüzde bir karşılaştırma tablosu yeterli.

### 6.13 Duyarlılık analizi
- Her kriterin ağırlığı sırayla ×0,5, ×0,75, ×1,25, ×1,5 ve ×2 yapılır; diğer ağırlıklar sabit kalır. Toplam 50 deneme yapılır.
- **Sağlamlık %** = birinci rotanın kaç denemede birinci kaldığı.
- **Tornado grafiği:** Her kriter için birincinin en yakın rakibine puan farkının (lead) ne kadar oynadığını gösterir. Çubuk kırmızı çizginin soluna geçiyorsa o kriter birinciyi değiştirebiliyor demektir.

---

## 7. Arayüz bölümleri ve "ne işe yarar / olmazsa ne olur"

| Bölüm | Ne işe yarar | Olmasaydı ne olurdu |
|---|---|---|
| **3 adımlı form** | Bilgiyi parça parça, açıklamalarla ister | Tek uzun form korkutucu olur, hatalı giriş artar |
| **Ürün arama (TF-IDF)** | HS kodu bilmeden ürün girilir | Kullanıcı 161 kategoriden kodu kendisi bulmak zorunda kalırdı |
| **Örnek işletmeler** | Tek tıkla demo | Sunumda formu elle doldurmak gerekirdi |
| **Öneri kartı** | Kararı tek cümlede verir | Kullanıcı tabloda kaybolurdu |
| **Sağlamlık %** | Öneriye ne kadar güvenileceğini söyler | "Bu sonuç tesadüf mü?" sorusu cevapsız kalırdı |
| **Rota puanları grafiği** | İlk 8 rotanın puan farkını gösterir | Birinci ile ikinci arasındaki farkın büyüklüğü görülmezdi |
| **En iyi 3** | Alternatifleri öne çıkarır | Tek öneriye kilitlenilirdi |
| **Ne olursa? simülasyonu** | Fiyat, maliyet ve kur değişince sonucun nasıl değiştiğini gösterir; başabaş fiyatını verir | "Kur düşerse?" sorusu cevaplanamazdı. KDS'nin "what-if" özelliği budur |
| **Radar (profil)** | Rotanın güçlü ve zayıf yanlarını tek bakışta gösterir | 10 sayıyı tek tek okumak gerekirdi |
| **Öncelikler (hazır profil / kaydırıcı / AHP)** | Kararı kullanıcının değerlerine göre kişiselleştirir | Sistem herkese aynı cevabı verirdi; KDS değil "kara kutu" olurdu |
| **Tüm seçenekler (liste / harita)** | Elenmeyen bütün rotalar | Yalnızca ilk 3 görülürdü |
| **Rota karşılaştırma** | İki rotayı kriter kriter yan yana koyar | "Neden Almanya değil?" sorusu cevaplanamazdı |
| **Kayıtlı senaryolar** | Farklı denemeleri kaydedip kıyaslar | Her denemeyi kâğıda not etmek gerekirdi |
| **Elenen rotalar** | Hangi kuralla neyin elendiğini gösterir | Bazı ülkelerin neden listede olmadığı anlaşılmazdı (şeffaflık) |
| **Tornado ve duyarlılık tablosu** | Hangi kriterin kararı değiştirebileceğini gösterir | Önerinin kırılgan noktaları bilinmezdi |
| **Yöntem ve veri** | Regresyon katsayıları, kümeler, kaynaklar | Akademik dayanak görünmezdi |
| **Sağ panel (detay)** | Seçili rotanın talep grafiği, kâr dökümü, risk histogramı, uyarıları | Puanın arkasındaki sayılar görülmezdi |
| **PDF rapor** | Kararı belgeye dönüştürür | Sonuç paylaşılamazdı |
| **Terimler / Büyük yazı** | Teknik terim açıklaması, erişilebilirlik | Teknik olmayan kullanıcı zorlanırdı |

---

## 8. "Ne olursa ne olur?" senaryoları

### Kullanıcı girdisine bağlı durumlar

| Durum | Sistem ne yapar |
|---|---|
| **"Ürünüm el yapımı" işaretlenmezse** | Etsy'nin bütün rotaları elenir (yalnızca el yapımı kabul ediyor) |
| **El yapımı işaretlenirse** | Etsy dahil olur ve el yapımı ürünler için "pazaryeri uyumu" puanı artar |
| **Ürün gıdaysa** | Gıda kabul etmeyen pazaryerleri (Etsy, eBay vb.) elenir; tarım gümrük oranı kullanılır; FDA, SFDA ve helal uyarıları çıkar. Kahve örneğinde 63 rotadan 37'si elenir |
| **Aylık bütçe düşükse** (örn. 100 $) | Aylık ücreti 30 $'ı aşan pazaryerleri elenir (Amazon 40 $, Kaufland ve Cdiscount 43 $) |
| **Satış fiyatı çok düşükse** | Kârı negatif çıkan rotalar elenir. Seramik örneğinde 25,9 $'da 22 rota, 17,5 $'da 63 rotanın tamamı elenir |
| **Tüm rotalar elenirse** | "Tüm rotalar elendi" mesajı çıkar ve fiyatı artırma ya da maliyeti düşürme önerilir; nedenler "Elenen rotalar"da yazar |
| **Kur yükselirse** (TL değer kaybederse) | TL maliyet dolar olarak ucuzlar, kâr artar. Kur düşerse tersi olur. Seramik örneğinde kur 43,96'ya inince kâr $10'dan $1,77'ye düşer, 38 rota elenir |
| **Maliyet artarsa** | Kâr düşer, başabaş fiyatı yükselir, zarar riski artar |
| **Ağırlık (kg) artarsa** | Kargo pahalanır. Uzak bölgeler (Avustralya, Japonya, ABD) daha çok etkilenir |
| **Kapasite düşükse** | Aylık ücret daha az ürüne bölünür, adet başı maliyet artar. Aylık ücretli pazaryerleri dezavantajlı olur |
| **Müşteriyle konuşulan dil az ise** | Rota elenmez ama dil uyarısı çıkar. Türkçe desteği olan pazaryerlerinde (Trendyol, Amazon) uyarı çıkmaz |

### Ağırlık ve analiz durumları

| Durum | Sistem ne yapar |
|---|---|
| **"Kâr öncelikli" profil seçilirse** | Kâr ağırlığı artar; en kârlı rotalar (çoğunlukla KDV'si düşük Körfez ülkeleri) yükselir |
| **"Büyüyen pazar" profili seçilirse** | Talep büyümesi ve potansiyel öne çıkar; sıralama değişebilir |
| **AHP'de çelişkili karşılaştırma yapılırsa** (CR ≥ 0,10) | Ağırlıklar uygulanamaz; kullanıcıdan karşılaştırmaları gözden geçirmesi istenir |
| **Sağlamlık düşükse** (örn. %50) | Öneri ağırlıklara çok hassastır; kullanıcı tornado grafiğinden hangi kriterin kararı değiştirdiğine bakmalıdır |
| **Sadece 1 rota kalırsa** | Karşılaştırma kartı ve tornado grafiği gizlenir (kıyaslanacak rakip yok) |

### Veri ve teknik durumlar

| Durum | Sistem ne yapar |
|---|---|
| **Bir ülke-ürün çiftinin verisi yoksa** | O kriter diğer rotaların medyanıyla doldurulur; talep grafiğinde "ticaret verisi yok" yazar |
| **Talep serisi 5 yıldan kısaysa** | Holt çalışmaz, büyüme 0 kabul edilir |
| **Türkiye o ülkeye o ürünü hiç satmıyorsa** | RMS 0 olur (rekabet gücü düşük) ama potansiyel yüksek çıkabilir: "fırsat var ama zor" |
| **Yazılan ürün listede yoksa** | Yine en yakın 3 kategori önerilir ama uyum yüzdesi çok düşük olur (örn. "uzay roketi" → %8); kullanıcı doğru olanı seçmelidir |
| **Backend kapalıysa** | Formda "Sunucuya ulaşılamadı" uyarısı çıkar |
| **Tarayıcı verisi silinirse** | Kayıtlı senaryolar gider (tarayıcıda, localStorage'da tutuluyor; en fazla 20 kayıt) |
| **Comtrade verisini güncellemek istenirse** | `data/raw/comtrade.csv` silinip `python etl.py` çalıştırılır (~15 dakika) |

---

## 9. Sınırlılıklar (dürüstçe söylenmesi gerekenler)

1. **Statik değerler yaklaşıktır:** Komisyon, kargo, KDV ve gümrük oranları temsili değerlerdir, canlı bir tarifeden gelmez.
2. **HS4 düzeyi:** "Deri ayakkabı" tek kategoridir; erkek botu ile kadın sandaleti ayrılmaz. Daha ayrıntılı 6 haneli HS6 kodlarına geçilebilir.
3. **Yıllık veri:** Mevsimsellik (örneğin yılbaşı talebi) görülmez.
4. **Monte Carlo dağılımları varsayımdır:** ±%10 kur oynaklığı gibi değerler geçmiş gözlemlerden değil, makul varsayımlardan gelir.
5. **Çekim modelinin R² değeri 0,34'tür:** Model ihracatın ancak üçte birini açıklıyor. Potansiyel kriteri bu yüzden düşük ağırlıklıdır (0,08).
6. **Pazaryeri kapsamı:** Kaufland, Cdiscount, eMAG ve Walmart'ın Türkiye'den satıcı kabulü başvuru öncesi doğrulanmalıdır.
7. **Rekabet yok sayılıyor:** Aynı pazaryerinde kaç rakip satıcı olduğu verisi yok.

---

## 10. Sunumda gelebilecek sorular ve kısa cevaplar

**S: Neden Katar ve Kuveyt sık sık birinci çıkıyor?**
C: KDV'leri %0 olduğu için net fiyat yüksek kalıyor. Trendyol'un Türkçe desteği var ve aylık ücreti yok (komisyonu %18 ile aslında yüksek), Körfez kargosu da AB kadar hızlı (4 gün). Kâr ağırlığı yüksek olduğunda öne çıkmaları beklenir. "Büyüyen pazar" profili seçilince sıralama değişir.

**S: Ağırlıkları kim belirliyor?**
C: Varsayılan dengeli ağırlıklar literatür ve sağduyuyla belirlendi; en yüksek ağırlık kâra (0,18) verildi. Kullanıcı bunları hazır profillerle, kaydırıcılarla ya da AHP ile değiştirebilir.

**S: Sonuç ne kadar güvenilir?**
C: Bunun için üç gösterge var:
- **Sağlamlık %:** ağırlık değişince öneri ne kadar korunuyor.
- **Zarar olasılığı:** belirsizlik altında risk.
- **MAPE:** talep tahmininin geçmişteki isabeti.

**S: Neden logaritma aldınız?**
C: ABD'nin pazarı bazı ülkelerin yüz katı. Log alınmazsa ABD tek başına bütün sıralamayı belirler. Log, "pazar büyüdükçe faydası azalarak artar" varsayımıdır.

**S: AHP ile TOPSIS'i neden birlikte kullandınız?**
C: AHP öznel yargıyı sayıya çevirir (ağırlık). TOPSIS ise bu ağırlıklarla nesnel verileri birleştirip sıralar. Her biri kararın farklı bir parçasını çözer.

**S: Yapay zekâ var mı?**
C: Makine öğrenmesi tarafında TF-IDF ile metin eşleştirme ve K-Means kümeleme var. İstatistiksel modeller (Holt, regresyon) ve simülasyon (Monte Carlo) var. Bir de kural tabanlı uzman sistem var. Üretken yapay zekâ (sohbet botu) yok; kararlar izlenebilir ve açıklanabilir olsun diye bilerek tercih edilmedi.

**S: Veri ne kadar güncel?**
C: Comtrade 2015–2024 yıllık veri; ülkeler veriyi 1–2 yıl gecikmeyle bildirir. Kur, veri her çekildiğinde TCMB'den alınır; şu anki kur 15.12.2026 tarihli.

---

## 11. Rakamlarla proje

| | |
|---|---|
| Ülke | 20 |
| Pazaryeri | 11 |
| Satış rotası | 63 |
| Ürün kategorisi | 161 (29'u gıda) |
| Ticaret verisi | 63.395 satır, 2015–2024 |
| Kriter | 10 |
| Monte Carlo senaryosu | 5.000 / rota |
| Duyarlılık denemesi | 50 |
| AHP karşılaştırması | 45 çift |
| Otomatik test | 12 (tamamı geçiyor) |
| Teknoloji | Python (FastAPI, pandas, scikit-learn, statsmodels), React (Vite, Recharts), SQLite |
