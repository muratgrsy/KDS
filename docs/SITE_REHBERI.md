# E-İhracat Pusulası: Site Rehberi

Bu belge, sitenin her bölümünün ne işe yaradığını, kullanıcının orada ne yapabileceğini ve arka planda hangi yöntemin çalıştığını anlatır. Sunum, rapor ve yeni ekip üyeleri için hazırlanmıştır.

## Sistem ne yapar?

E-ihracata başlamak isteyen bir KOBİ'nin "Ürünümü hangi ülkede, hangi pazaryerinde satmalıyım?" sorusuna gerekçeli bir cevap verir. Kullanıcı ürününü ve maliyetlerini girer; sistem **20 ülke** ile **11 pazaryerinden** oluşan **63 satış rotasını** (ülke + pazaryeri çifti) gerçek ticaret verisiyle karşılaştırır, uygun olmayanları eler, kalanları 10 kritere göre puanlar ve en uygun rotayı nedenleriyle önerir.

Ürün kapsamı 161 kategoridir (gümrük tarifesindeki 4 haneli HS kodları): giyim ve ayakkabı, çanta ve aksesuar, kozmetik, ev tekstili ve halı, mutfak eşyası, mobilya, elektronik ve küçük ev aletleri, araç yedek parçası, yapı ve banyo ürünleri, oyuncak, spor, müzik aletleri, evcil hayvan ürünleri ve 29 gıda kategorisi.

Karar akışı üç adımdır:

1. **Ele:** Kural motoru ürüne, bütçeye ya da kârlılığa uymayan rotaları çıkarır.
2. **Puanla:** Kalan rotalar kâr, risk, talep, rekabet ve lojistik gibi 10 kritere göre ölçülür.
3. **Sırala:** TOPSIS yöntemi rotaları sıralar; en uygun rota gerekçesiyle sunulur.

---

## 1. Üst bar (her ekranda)

| Öğe | Ne işe yarar |
|---|---|
| **E-İhracat Pusulası** logosu | Sitenin adı ve kısa tanımı. |
| **İlerleme adımları** (Bilgileri girin → Pazarlar karşılaştırılır → Kararı inceleyin) | Kullanıcının akışın neresinde olduğunu gösterir. |
| **Büyük yazı** | Tüm metinleri büyütür; tercih tarayıcıda hatırlanır. Erişilebilirlik içindir. |
| **Terimler** | Rota, HS kodu, TOPSIS, AHP, Holt, Monte Carlo gibi 10 terimin sade Türkçe açıklamalarını açar. |

## 2. Giriş ekranı

### Sol taraf: tanıtım

- **"İhracata nereden başlamalı?" başlığı:** Sistemin amacını özetler.
- **Ele / Puanla / Sırala kartları:** Karar sürecinin üç adımını anlatır.
- **"Acele mi?" örnek işletmeleri:** Seramik atölyesi, zeytinyağı üreticisi, deri çanta üreticisi, peştemal atölyesi. Tek tıkla formu doldurup analizi çalıştırır; sunumda hızlı demo içindir.
- **Veri kaynakları satırı:** Kullanılan gerçek verileri (UN Comtrade, Dünya Bankası, TCMB) belirtir.

### Sağ taraf: 3 adımlı form (sihirbaz)

**Adım 1: Ne satmak istiyorsunuz?**
- **Ürün arama kutusu:** Kullanıcı ürününü kendi kelimeleriyle yazar ("el yapımı seramik kupa", "spor ayakkabı", "fren balatası"). Sistem bunu en yakın gümrük kategorisine (HS kodu) çevirir ve en olası 3 kategoriyi önerir. *Yöntem: TF-IDF karakter n-gram + kosinüs benzerliği; Türkçe eklerden etkilenmez.*
- **Kategori seçimi:** Kullanıcı önerilenlerden ürününe en uygun olanı seçer.
- **"Ürünüm el yapımı" kutusu:** İşaretlenirse Etsy gibi yalnızca el yapımı ürün kabul eden pazaryerleri de değerlendirilir.

**Adım 2: Fiyat ve maliyetiniz**
- **Satış fiyatı (USD):** Müşterinin ödeyeceği, KDV dahil fiyat.
- **Birim maliyet (TL):** Malzeme, işçilik ve paketleme dahil.
- **Paketli ağırlık (kg):** Kargo ücreti buna göre hesaplanır.

**Adım 3: İşletmeniz**
- **Aylık üretim kapasitesi:** Pazaryeri aylık ücretleri bu adede bölünüp birim maliyete eklenir.
- **Aylık pazaryeri bütçesi (USD):** Aylık ücreti bu bütçenin %30'unu aşan pazaryeri elenir.
- **Destek dilleri:** Müşteriye hangi dillerde cevap verilebileceği. Ülkenin dili desteklenmiyorsa uyarı üretilir.
- **"En uygun pazarları bul":** Analizi başlatır.

Alanlar boş başlar, örnek değerler gri ipucu olarak görünür. Bir alan hatalıysa hemen altında açıklama çıkar; tüm alanlar doğru doldurulmadan düğme açılmaz.

### Analiz sırasında

Form yerine dört aşama sırayla işaretlenir: ticaret verisi okunuyor → rotalar eleniyor → puanlanıyor → 5.000 risk senaryosu hesaplanıyor. Kullanıcının sistemin ne yaptığını görmesi içindir.

## 3. Sonuç ekranı

### Üst şerit
- **Bilgileri değiştir:** Forma geri döner; girilen bilgiler korunur.
- **Özet:** Ürün, satış fiyatı ve maliyet.

### Öneri kartı (koyu kart)
Sistemin kararı: "**X pazarında Y üzerinden satmanızı öneriyoruz**".
- **Adet başına kâr:** Monte Carlo ortalaması (USD).
- **Zarar riski:** 5.000 senaryonun yüzde kaçında zarar edildiği.
- **Önerinin sağlamlığı:** Kriter ağırlıkları değiştirildiğinde önerinin yüzde kaç denemede birinci kaldığı.
- **Öne çıkan yanlar:** Bu rotanın en güçlü olduğu kriterler.
- **Raporu indir (PDF):** Girdileri, öneriyi, ilk 5 rotayı, elenen rotaları, ağırlıkları ve yöntemi içeren yazdırılabilir rapor.

### Rota puanları grafiği
İlk 8 rotanın uygunluk puanı (0–1). Seçili rota turkuaz gösterilir; bir sütuna tıklamak o rotayı seçer.

### En iyi 3 seçenek
İlk üç rotanın kartları: ülke, pazaryeri, adet başına kâr, zarar riski ve uygunluk puanı. Karta tıklamak, sağdaki ayrıntı panelini o rotaya göre açar.

### Ne olursa? (simülasyon)
Satış fiyatı, birim maliyet ve dolar kuru için sürgüler. Sürgü bırakıldığında analiz baştan yapılır ve sonuç ilk analizle karşılaştırılır:
- Önerilen rota değişti mi?
- Adet başına kâr ne kadar değişti?
- Kaç rota elendi?
- **Başabaş fiyatı:** Seçili rotada zarar etmemek için gereken en düşük satış fiyatı ve şu anki fiyatın bu sınıra uzaklığı.

"Başlangıç değerlerine dön" sürgüleri sıfırlar. *Amaç: "Fiyatı düşürürsem / kur düşerse ne olur?" sorularını cevaplamak.*

### Seçili rotanın profili
Seçili rotanın 10 kriterdeki puanını gösteren radar grafik. Dışa yakın nokta o kriterde iyi demektir.

### Sizin için ne daha önemli? (kriter ağırlıkları)
- **Hazır profiller:** Dengeli (varsayılan), Kâr öncelikli, Düşük risk, Büyüyen pazar. Biri seçilince sıralama anında yeniden hesaplanır.
- **Kriterleri tek tek ayarla:**
  - **Kaydırıcılar:** Her kriterin ağırlığı elle ayarlanır.
  - **İkili karşılaştırma (AHP):** Kriterler ikişer ikişer karşılaştırılır, ağırlıklar Saaty yöntemiyle hesaplanır. Tutarlılık oranı (CR) 0,10'un üzerindeyse karşılaştırmalar çelişkili sayılır ve ağırlıklar uygulanamaz.
  - **Varsayılana dön.**

### Tüm seçenekler
Elenmeyen bütün rotalar.
- **Liste görünümü:** Sıra, ülke ve pazaryeri, uygunluk puanı, adet başına kâr (%90 aralığıyla), zarar riski, yıllık talep artışı. "Bu tablo nasıl okunur?" açıklaması vardır.
- **Harita görünümü:** Ülkeler en iyi rotalarının puanına göre renklenir (koyu = yüksek); tüm rotaları elenen ülkeler gri. İstanbul'dan seçili ülkeye hareketli bir rota çizgisi çizilir. Ülkeye tıklamak en iyi rotasını seçer.

### Rota karşılaştırma
İki rota seçilir; ⇆ düğmesi yerlerini değiştirir.
- **Özet cümle:** Hangi rotanın kaç kriterde önde olduğu ve toplam puanlar.
- **Üst üste radar grafik:** Biri mor, diğeri turkuaz.
- **Tablo:** 10 kriterin gerçek değerleri ve bir adetin kâr dökümü (KDV, komisyon, kargo, gümrük, aylık ücret payı, maliyet). Her satırda daha iyi olan hücre ✓ ile vurgulanır.

*Amaç: "Neden Almanya değil de Hollanda?" sorusunu kriter kriter cevaplamak.*

### Kayıtlı senaryolar
- **Kaydet:** O anki girdiler, öncelikler ve sonuç özeti bir adla kaydedilir.
- **Tablo:** Senaryolar fiyat, maliyet, kur, öncelik profili, önerilen rota, kâr, risk ve elenen rota sayısıyla yan yana durur. En kârlı senaryo vurgulanır.
- **Yükle:** Senaryoyu geri getirip analizi yeniden çalıştırır.
- **Sil:** Kaydı kaldırır.

Kayıtlar tarayıcıda tutulur (en fazla 20) ve sayfa yenilense de kalır.

### Daha fazla analiz (sekmeler)
- **Elenen rotalar:** Kural motorunun hangi kuralla hangi rotaları elediği, kurallara göre gruplanmış hâlde. Örnekler: "Etsy yalnızca el yapımı ürün kabul eder", "Aylık ücret bütçenin %30'unu aşıyor", "Beklenen birim kâr negatif".
- **Öneri ne kadar sağlam?**
  - **Duyarlılık (tornado) grafiği:** Her kriterin ağırlığı yarıya inince ve iki katına çıkınca, birinci rotanın en yakın rakibine puan farkının nasıl değiştiğini gösterir. Kriterler etkisine göre sıralıdır. Kırmızı kesikli çizginin soluna geçen çubuk birinci rotayı değiştirir; bu kriterler ⚠ ile işaretlidir.
  - **Duyarlılık tablosu:** Her kriter ve ağırlık çarpanı (×0,5 … ×2) için birinci rotanın ne olduğu.
- **Yöntem ve veri:**
  - Çekim modelinin regresyon katsayıları ve R² değeri.
  - K-Means ülke kümeleri ve siluet skoru.
  - Kullanılan yöntemlerin listesi, veri kaynakları ve varsayımlar.

## 4. Sağ panel: seçili rotanın ayrıntısı

Bir rota seçildiğinde açılır (geniş ekranda sağda sabit, dar ekranda sayfanın altında).

| Bölüm | Ne gösterir | Yöntem |
|---|---|---|
| **Başlık** | Ülke · pazaryeri ve uygunluk puanı | TOPSIS |
| **Neden bu sırada?** | En güçlü 3 kriter ve en zayıf yan | Kriter katkıları |
| **Dikkat etmeniz gerekenler** | İzin, kayıt ve sertifika uyarıları. Örnekler: gıdada FDA/SFDA kaydı, kozmetikte AB CPNP bildirimi, elektronikte CE/WEEE ya da FCC, oyuncakta EN 71 / CPSC, dil desteği | Kural motoru |
| **Bu ülkede ürününüze talep var mı?** | Ülkenin bu ürün için 2015–2024 dünyadan ithalatı, Türkiye'den aldığı kısım ve 2 yıllık tahmin. Altında yıllık büyüme tahmini ve geriye dönük test hatası (MAPE) | Holt üstel düzeltme (sönümlü trend) |
| **Bir adet satınca ne kadar kazanırsınız?** | Satış fiyatından KDV, komisyon, kargo, gümrük, aylık ücret payı ve maliyet düşülerek net kâr ve marj | Birim kâr hesabı |
| **Ne kadar risk var?** | 5.000 senaryonun kâr dağılımı (kırmızı = zarar), ortalama, %90 aralık, zarar olasılığı | Monte Carlo (kur, kargo, fiyat belirsizliği) |
| **Kriter karnesi** | 10 kriterin 0–1 puanı | Min-max normalizasyon |

## 5. Kriterler

| Kriter | Yön | Ne ölçer | Kaynak / yöntem |
|---|---|---|---|
| Pazar büyüklüğü | Yüksek iyi | Ülkenin bu üründeki yıllık ithalatı | UN Comtrade |
| Talep büyümesi | Yüksek iyi | Tahmin edilen yıllık ithalat büyümesi | Holt modeli |
| Türkiye'nin rekabet gücü | Yüksek iyi | Türkiye'nin o ülkedeki ürün payının genel payına oranı | Göreli pazar payı |
| Kullanılmamış potansiyel | Yüksek iyi | Olması gereken ile gerçekleşen Türkiye ihracatı farkı | Çekim modeli (EKK) |
| Beklenen birim kâr | Yüksek iyi | Adet başına ortalama kâr | Monte Carlo |
| Zarar olasılığı | Düşük iyi | Senaryoların yüzde kaçında zarar edildiği | Monte Carlo |
| Lojistik performansı | Yüksek iyi | Dünya Bankası LPI skoru | Dünya Bankası |
| Teslim süresi | Düşük iyi | Bölgeye göre ortalama teslim günü | Statik tablo |
| Dijital hazırlık | Yüksek iyi | İnternet kullanan nüfus oranı | Dünya Bankası |
| Pazaryeri uyumu | Yüksek iyi | Türkçe satıcı desteği ve el yapımı uyumu | Statik tablo |

## 6. Arka plan (sunucu)

Frontend, FastAPI ile yazılmış bir REST API'ye bağlanır. API dokümantasyonu `http://localhost:8000/docs` adresindedir.

| Uç nokta | Görevi |
|---|---|
| `GET /api/meta` | Ülkeler, pazaryerleri, ürünler, kriterler, varsayılan ağırlıklar, model özetleri |
| `GET /api/match?q=...` | Ürün tarifini HS koduna eşler |
| `POST /api/analyze` | Eleme, kâr, Monte Carlo, TOPSIS, başabaş fiyatı ve duyarlılık analizini yapar |
| `GET /api/country/{iso3}?hs=...` | Bir ülke-ürün çiftinin talep geçmişi ve tahmini |
| `POST /api/ahp` | İkili karşılaştırma matrisinden ağırlık ve tutarlılık oranı |

**Veri hattı (`backend/etl.py`):** UN Comtrade (2015–2024, 20 ülke × 161 ürün, dünyadan ve Türkiye'den ithalat), Dünya Bankası göstergeleri (kişi başı GSYH, nüfus, internet kullanımı, LPI) ve TCMB kuru çekilip SQLite veritabanına (`data/kds.db`) yazılır.

**Statik tablolar (`backend/data/static`):** Ülkeler (KDV, gümrük oranları, ticaret anlaşmaları), pazaryerleri (komisyon, sabit ücretler, kabul ettikleri ürünler), kargo bölgeleri, ürün kategorileri. Bu değerler yaklaşıktır; başvuru öncesi güncel tarifeyle doğrulanmalıdır.
