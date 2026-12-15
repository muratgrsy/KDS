# E-İhracat Pusulası: Arayüz Anlatım Raporu

> Bu rapor sitenin **ekranda gördüğünüz her parçasını**, yani her kutuyu, grafiği, tabloyu ve düğmeyi, yukarıdan aşağıya sırayla anlatır. Her parça için şu sorular cevaplanır:
>
> - **Ne gösterir?**
> - **Nasıl okunur?**
> - **Veri nereden geliyor, hangi yöntem hesaplıyor?**
> - **Ne olursa ne olur?** (kullanıcı bir şeyi değiştirirse ya da veri eksikse)
>
> Sonda, hangi kutunun hangi algoritmayla çalıştığını gösteren tek sayfalık bir özet tablo var.
>
> Rapordaki örnek rakamlar, giriş ekranındaki **"Seramik atölyesi"** örneğinden alınmıştır: el yapımı seramik kupa, 35 $ satış fiyatı, 250 TL maliyet, 0,8 kg, ayda 200 adet, 500 $ bütçe.

---

## Sitenin genel düzeni

Site iki ekrandan oluşur:

1. **Giriş ekranı:** Kullanıcı ürününü ve işletme bilgilerini girer.
2. **Sonuç ekranı:** Sistemin önerisi ve onu açıklayan kartlar yer alır. Geniş ekranda sağda sabit bir **ayrıntı paneli** durur.

İki ekranda da en üstte **üst bar**, arkada **cam efektli dünya haritası** bulunur.

---

## A. Her ekranda olanlar

### A1. Üst bar

| Parça | Ne gösterir / ne işe yarar |
|---|---|
| **Pusula simgesi + "E-İhracat Pusulası"** | Sitenin adı. Altında "Hedef ülke ve pazaryeri seçimi için karar destek sistemi" yazar. |
| **İlerleme adımları:** ① Bilgileri girin ② Pazarlar karşılaştırılır ③ Kararı inceleyin | Kullanıcının sürecin neresinde olduğunu gösterir. Form doldurulurken 1., analiz sürerken 2., sonuç ekranında 3. adım aktiftir. |
| **Büyük yazı** düğmesi | Bütün yazıları büyütür. Tercih tarayıcıda saklanır, sayfa yenilense de kalır. Görme güçlüğü olanlar ve projeksiyonla sunum için. |
| **Terimler** düğmesi | Açılır pencerede 10 terimi sade Türkçeyle açıklar: Rota, HS kodu, Eleme, TOPSIS, AHP, Talep büyümesi (Holt), Rekabet gücü, Kullanılmamış potansiyel, Monte Carlo, Duyarlılık analizi. |

**Olmasaydı:** Teknik bilgisi olmayan bir işletme sahibi "TOPSIS puanı" gibi ifadelerde takılırdı.

### A2. Arka plandaki harita

- **Ne gösterir:** Cam (mercek) efektiyle hafif bükülmüş bir dünya haritası. Merkezi Avrupa'dır. İstanbul'dan sistemdeki ülkelere ince yay çizgileri gider.
- **Ne işe yarar:** Yalnızca görseldir, veri taşımaz. "Türkiye'den dünyaya satış" fikrini ilk bakışta anlatır.

---

## B. Giriş ekranı

### B1. Sol taraf: tanıtım

| Parça | Ne gösterir / ne işe yarar |
|---|---|
| **"İhracata nereden başlamalı?" başlığı ve metni** | Sistemin ne yaptığını tek cümlede anlatır: "Sistem 20 ülke ve 11 pazaryerinden oluşan 63 satış rotasını gerçek ticaret verisiyle karşılaştırır…". Bu sayılar veritabanından okunur; ülke eklenirse kendiliğinden değişir. |
| **Ele / Puanla / Sırala kartları** | Karar sürecinin 3 adımı: uymayan rotalar elenir, kalanlar 10 kritere göre puanlanır, ardından TOPSIS ile sıralanır. Kullanıcı sonucu görmeden önce sistemin mantığını öğrenir. |
| **"Acele mi?" örnek işletmeler:** Seramik atölyesi, Zeytinyağı üreticisi, Deri çanta üreticisi, Peştemal atölyesi | Tek tıkla formu gerçekçi değerlerle doldurur ve analizi başlatır. Sunumda hızlı demo için. |
| **Veri kaynakları satırı** | Kullanılan resmi kaynakları gösterir: UN Comtrade, Dünya Bankası, TCMB. |

### B2. Sağ taraf: 3 adımlı form

Formun her adımının üstünde "Adım 1 / 3" yazısı ve bir ilerleme çubuğu vardır. Tek uzun form yerine parça parça sormak, yarıda bırakmayı azaltır.

#### Adım 1: "Ne satmak istiyorsunuz?"

| Parça | Açıklama |
|---|---|
| **Ürün arama kutusu** | Kullanıcı ürününü kendi kelimeleriyle yazar: "spor ayakkabı", "Türk kahvesi", "fren balatası" gibi. |
| **"Ürününüze en yakın kategoriyi seçin" listesi** | Yazıldıkça en yakın **3 kategori** belirir. Her birinde kategori adı, HS kodu ve **uyum yüzdesi** vardır, örneğin *Spor ayakkabı (sneaker) · HS 6404 · uyum %77*. En yüksek uyumlu olan seçili gelir. |
| **"Ürünüm el yapımı" kutusu** | İşaretlenirse Etsy gibi yalnızca el yapımı kabul eden pazaryerleri de değerlendirilir. |

**Veri ve yöntem:** 161 kategorilik ürün listesi ve **TF-IDF + kosinüs benzerliği**. Metin 3–5 harflik parçalara bölünür; böylece "kupalar", "kupası" ve "kupa" aynı kategoriyi bulur. Uyum yüzdesi, yazılan metinle kategorinin metni arasındaki benzerliktir.

**Ne olursa:**
- **Listede olmayan bir şey yazılırsa:** Yine 3 öneri gelir ama uyum çok düşük olur ("uzay roketi" → %8). Kullanıcı doğru kategoriyi kendisi seçmelidir.
- **"El yapımı" işaretlenmezse:** Sonuçta Etsy'nin 15 rotasının hepsi elenir.
- **Kutu boşsa:** "Devam et" düğmesi kapalıdır; altında "Devam etmek için ürününüzü yazın" yazar.

#### Adım 2: "Fiyat ve maliyetiniz"

| Alan | Ne sorar | Nerede kullanılır |
|---|---|---|
| **Satış fiyatı (USD)** | Müşterinin ödeyeceği, KDV dahil fiyat | Kâr hesabı, başabaş fiyatı, Monte Carlo |
| **Birim maliyet (TL)** | Malzeme, işçilik ve paketleme dahil maliyet | TCMB kuruyla dolara çevrilir, kârdan düşülür |
| **Paketli ağırlık (kg)** | Kargo ağırlığı | Kargo = bölge sabit ücreti + kg ücreti × ağırlık |

#### Adım 3: "İşletmeniz"

| Alan | Ne sorar | Nerede kullanılır |
|---|---|---|
| **Aylık kapasite** | Ayda kaç adet üretilebildiği | Pazaryerinin aylık ücreti bu sayıya bölünüp adet maliyetine eklenir |
| **Aylık pazaryeri bütçesi (USD)** | Üyeliklere ayrılabilecek para | Aylık ücreti bütçenin **%30'unu aşan** pazaryeri elenir |
| **Destek dilleri** | Müşteriyle hangi dillerde yazışılabileceği | Ülkenin dili de İngilizce de yoksa ve pazaryerinin Türkçe desteği yoksa uyarı çıkar |

**Ortak davranış:** Alanlar boş başlar; gri örnek değerler yalnızca ipucudur. Hatalı bir değer girilirse (örneğin negatif fiyat) hata mesajı alanın hemen altında çıkar ve düğme kapanır.

**Ne olursa:**
- **Bütçe 100 $ girilirse:** Amazon (40 $), Kaufland ve Cdiscount (43 $) elenir.
- **Kapasite çok düşükse:** Örneğin ayda 10 adette Amazon'un 40 $'lık aylık ücreti adet başına 4 $ maliyet ekler; aylık ücretli pazaryerleri geriye düşer.
- **Ağırlık artarsa:** En çok uzak bölgeler (Avustralya, Japonya, ABD) kaybeder.

#### Analiz sırasında

Form yerine 4 aşama sırayla işaretlenir:
1. Ticaret verisi okunuyor
2. Rotalar eleniyor
3. Puanlanıyor
4. 5.000 risk senaryosu hesaplanıyor

**Ne olursa:** Sunucu (backend) kapalıysa formda kırmızı bir uyarı çıkar: "Sunucuya ulaşılamadı".

---

## C. Sonuç ekranı (yukarıdan aşağıya)

### C1. Üst şerit: "Bilgileri değiştir" ve özet

- **Ne gösterir:** Geri düğmesi ve tek satırlık özet: *Seramik sofra ve mutfak eşyası · 35 USD satış · 250 TL maliyet*.
- **Ne işe yarar:** Kullanıcı hangi bilgilerle sonuç aldığını her an görür. Geri dönülünce form dolu kalır.

### C2. Öneri kartı (koyu mor, en büyük kart)

Sistemin **kararı** bu karttadır.

| Parça | Örnek | Ne gösterir | Nereden gelir |
|---|---|---|---|
| **İstanbul ✈ Katar** | | Rotanın yönü | — |
| **Başlık** | "Katar pazarında **Trendyol Global** üzerinden satmanızı öneriyoruz" | Sıralamada birinci olan rota | TOPSIS |
| **Adet başına kâr** | $10,08 | Bir adet satınca kalan ortalama kâr; sayı sıfırdan yukarı sayarak gelir | Monte Carlo (5.000 senaryonun ortalaması) |
| **Zarar riski** | %0 | Senaryoların yüzde kaçında zarar edildiği | Monte Carlo |
| **Önerinin sağlamlığı** | %90 | Kriter ağırlıkları değiştirildiğinde bu rotanın yüzde kaç denemede birinci kaldığı | Duyarlılık analizi (50 deneme) |
| **"Öne çıkan yanları"** | Beklenen birim kâr, Talep büyümesi, Zarar olasılığı | Rotanın en güçlü 3 kriteri | Normalize puan × ağırlık |
| **Kapsam cümlesi** | "63 rota karşılaştırıldı, 4 tanesi elendi." | Kaç rotanın değerlendirildiği | Kural motoru |
| **Raporu indir (PDF)** | | Yazdırılabilir A4 rapor açar (bkz. Bölüm E) | — |

**Nasıl okunur:** Kâr yüksek, risk düşük ve sağlamlık yüksekse öneri güvenilirdir. Sağlamlık **%60'ın altındaysa** öneri kıl payı birincidir; "Öneri ne kadar sağlam?" sekmesine bakmak gerekir.

**Ne olursa:** Tüm rotalar elenirse kart kırmızıya döner ve şu mesaj çıkar: "Bu bilgilerle kârlı bir rota bulunamadı… Genellikle satış fiyatını artırmak ya da maliyeti düşürmek sonucu değiştirir." Seramik örneğinde fiyat 17,5 $'a inince bu olur.

### C3. "Rota puanları" grafiği (öneri kartının yanında)

- **Ne gösterir:** İlk 8 rotanın uygunluk puanı (0–1), dikey sütunlarla. Altta ülke kodları (QAT, FRA, KWT…), sütunların üstünde puanlar yazar. Seçili rota **turkuaz**, diğerleri koyu mor renktedir.
- **Nasıl okunur:** Sütunlar birbirine yakınsa (örnekte 0,76, 0,72, 0,71) birinci ile diğerleri arasında büyük fark yoktur; alternatifler de ciddi seçeneklerdir. Birinci sütun belirgin şekilde öndeyse karar nettir.
- **Veri:** TOPSIS yakınlık katsayısı.
- **Etkileşim:** Bir sütuna tıklamak o rotayı seçer. Sağ panel ve radar grafiği o rotaya göre değişir.

### C4. "En iyi 3" kartları

- **Ne gösterir:** Yan yana 3 kart. Her kartta sıra numarası, ülke, pazaryeri, **adet başına kâr**, **zarar riski** ve uygunluk puanı çubuğu bulunur.
- **Zarar riskinin rengi:**
  - Yeşil: %5'in altı
  - Turuncu: %5–20
  - Kırmızı: %20'nin üstü
- **Ne işe yarar:** Tek öneriye kilitlenmeyi önler. Örnekte 2. sıradaki **Fransa · Etsy** daha az kârlıdır ($8,36) ama AB pazarındadır; kullanıcı onu tercih edebilir. 3. sıradaki **Kuveyt · Trendyol**, Katar'la aynı kârı verir.
- **Etkileşim:** Karta tıklamak rotayı seçer; seçili kart mor çerçeveyle vurgulanır.

### C5. "Ne olursa?" kartı (simülasyon)

KDS'nin **"what-if" (ne olursa)** analizinin yapıldığı yerdir.

| Parça | Açıklama |
|---|---|
| **3 sürgü** | Satış fiyatı (−%50 … +%50), Birim maliyet (−%50 … +%50), Dolar kuru (−%20 … +%30). Altta başlangıç değeri, yanda değişim yüzdesi yazar. |
| **Önerilen rota** | Yeni değerlerle birinci olan rota. Yanında yeşil **"Değişmedi"** ya da turuncu **"Değişti · önce Katar · Trendyol Global"** etiketi çıkar. |
| **Adet başına beklenen kâr** | Yeni kâr ve ilk analize göre fark. |
| **Elenen rota** | Yeni elenen rota sayısı ve önceki sayı. |
| **Başabaş cümlesi** | "Katar · Trendyol Global rotasında zarar etmemek için satış fiyatı en az **$22,64** olmalı. Şu anki fiyatınız bu sınırın **%55 üstünde**." |
| **Başlangıç değerlerine dön** | Sürgüleri sıfırlar. |

**Veri ve yöntem:** Sürgü bırakıldığında analizin tamamı yeniden çalışır: kurallar, Monte Carlo ve TOPSIS. Başabaş fiyatı, kârı sıfır yapan fiyattır; kâr fiyatla doğrusal değiştiği için formülle bulunur.

**Seramik örneğinde ne olursa:**

| Değişiklik | Sonuç |
|---|---|
| Fiyat 35 $ → 25,9 $ | Kâr $2,61; elenen rota 4 → 22 |
| Buna ek olarak kur 51 → 44 TL | Kâr $1,77; elenen rota 38. TL değer kazanınca maliyetin dolar karşılığı artar. |
| Fiyat 17,5 $ | 63 rotanın hepsi elenir |
| Maliyet +%50 | Kâr düşer, başabaş fiyatı yükselir |

**Olmasaydı:** "Kur düşerse ne olur?", "Fiyatı ne kadar indirebilirim?" gibi soruları cevaplamak için formu baştan doldurmak gerekirdi.

### C6. "Seçili rotanın profili" (radar grafiği)

- **Ne gösterir:** 10 köşeli örümcek ağı grafiği. Her köşe bir kriterdir: Pazar, Büyüme, Rekabet, Potansiyel, Kâr, Risk, Lojistik, Teslim, Dijital, Pazaryeri.
- **Nasıl okunur:**
  - Nokta dışa ne kadar yakınsa rota o kriterde o kadar iyidir: 1 = rotaların en iyisi, 0 = en kötüsü.
  - Risk ve Teslim **ters çevrilmiştir**: dışarıda olmak düşük risk ve kısa teslim demektir.
  - Geniş, dolgun bir şekil dengeli ve güçlü bir rotayı gösterir. Tek yöne sivri bir şekil, tek konuda güçlü bir rotayı gösterir.
- **Veri:** Her kriterin rotalar arasında **min-max normalizasyonu** (0–1).
- **Etkileşim:** Başka bir rota seçilince şekil değişir.

### C7. "Sizin için ne daha önemli?" (öncelikler)

Kararın **kişiselleştirildiği** yerdir; kullanıcının değer yargısı sisteme burada girer.

**Hazır profiller:** Dört düğme vardır. Biri seçilince sıralama anında yeniden hesaplanır.

| Profil | Ağırlıklar |
|---|---|
| **Dengeli** (varsayılan) | Kâr %18, pazar büyüklüğü %15, talep büyümesi %12… |
| **Kâr öncelikli** | Kâr %35, zarar olasılığı %15 |
| **Düşük risk** | Zarar olasılığı %30; lojistik ve teslim süresi %10'ar |
| **Büyüyen pazar** | Pazar büyüklüğü ve talep büyümesi %22'şer, potansiyel %14 |

**"Kriterleri tek tek ayarla"** (açılır bölüm) iki yöntem sunar. Ayrıca "Varsayılana dön" düğmesi vardır.

1. **Kaydırıcılar**
   - Her kriter için bir sürgü vardır. Yanında "yüksek iyi" ya da "düşük iyi" etiketi, sağında ağırlığın yüzdesi görünür.
   - Yüzdeler toplamı %100 olacak şekilde otomatik hesaplanır.
   - Bir kriteri 0'a çekmek, o kriteri yok saymak demektir.

2. **İkili karşılaştırma (AHP)**
   - 10 kriter ikişer ikişer **45 çift** olarak karşılaştırılır.
   - Her çiftte bir sürgü vardır. Altında "Beklenen birim kâr 3 kat daha önemli" gibi bir cümle yazar (Saaty 1–9 ölçeği).
   - Sürgüler, o anki ağırlıklardan türetilmiş tutarlı bir başlangıçla açılır.
   - Üstte hesaplanan ağırlıklar çubuklarla gösterilir. Yanda **Tutarlılık oranı (CR)** ve λmax yer alır.
   - **CR < 0,10:** Değer yeşil görünür ve "Ağırlıkları uygula" düğmesi açılır.
   - **CR ≥ 0,10:** Değer kırmızı görünür, "karşılaştırmalar çelişkili" yazar ve düğme kapalı kalır.

**Ne olursa:**
- **"Kâr öncelikli" seçilirse:** KDV'si %0 olan Körfez ülkeleri (Katar, Kuveyt) daha da öne çıkar.
- **"Büyüyen pazar" seçilirse:** Büyük pazarlar (Almanya, ABD) yükselir.
- **AHP'de çelişkili karşılaştırma yapılırsa:** "Kâr > Risk, Risk > Pazar ama Pazar > Kâr" gibi yargılar CR'yi yükseltir ve ağırlıklar uygulanamaz.
- **Ağırlık değişince:** Bütün kartlar (öneri, grafikler, tablo) çeyrek saniye içinde yenilenir.

**Olmasaydı:** Sistem herkese aynı cevabı verirdi ve bir karar destek sistemi değil, bir "kara kutu" olurdu.

### C8. "Tüm seçenekler (59)": Liste ve Harita

Başlıktaki sayı, elenmeyen rota sayısıdır. Sağ üstteki düğmeyle Liste ve Harita görünümü arasında geçilir.

#### Liste görünümü (tablo)

| Sütun | Örnek (1. satır) | Nasıl okunur |
|---|---|---|
| **Sıra** | 1, **"En iyi seçim"** rozeti | — |
| **Ülke ve pazaryeri** | Katar, Trendyol Global | — |
| **Uygunluk puanı** | 0,76 ve bir çubuk | TOPSIS puanı; 1'e yakın olan daha iyi |
| **Adet başına kâr** | $10,08, altında küçük harfle $5,04 – $15,21 | Alttaki **%90 aralık**: senaryoların %90'ı bu aralıkta. Aralık genişse kâr belirsizdir. |
| **Zarar riski** | %0 (yeşil) | Renkler öneri kartındakiyle aynı |
| **Yıllık talep artışı** | +%16,2 (yeşil) | Holt tahmini; eksi (kırmızı) değer pazarın küçüldüğünü gösterir |

- Tablonun altında **"Bu tablo nasıl okunur?"** başlıklı açılır bir açıklama vardır.
- **Etkileşim:** Satıra tıklamak (ya da klavyeyle seçip Enter'a basmak) o rotayı seçer.

#### Harita görünümü

- **Ne gösterir:**
  - Ülkeler, **en iyi rotalarının puanına göre** mor tonlarla boyanır; koyu renk yüksek puan demektir.
  - **Bütün rotaları elenmiş ülkeler gri** görünür.
  - İstanbul'dan seçili ülkeye kesikli, hareketli bir rota çizgisi çizilir.
- **Nasıl okunur:** Hangi bölgenin (AB, Körfez, Kuzey Amerika) daha uygun olduğu bir bakışta görülür.
- **Etkileşim:** Bir ülkeye tıklamak o ülkenin en iyi rotasını seçer.

### C9. "Rota karşılaştırma"

**Ne gösterir:** İki açılır menüden iki rota seçilir; aradaki **⇆** düğmesi yerlerini değiştirir. Altında üç parça vardır:

1. **Özet cümle:** Hangi rotanın kaç kriterde önde olduğu ve iki toplam puan.
2. **Üst üste radar grafiği:** Birinci rota mor, ikinci rota turkuazdır. Bir şeklin diğerinden taştığı yerler, o rotanın üstün olduğu kriterlerdir.
3. **Tablo:**
   - **Kriterler:** 10 kriterin gerçek değerleri. Örnek, Katar · Trendyol ile Fransa · Etsy kıyası: pazar büyüklüğü $6,4 Mn'a karşı $193 Mn, lojistik (LPI) 3,5'e karşı 3,9.
   - **Bir adetin kâr dökümü:** KDV, komisyon, kargo, gümrük, aylık ücret payı, maliyet ve net kâr.
   - Her satırda daha iyi olan hücre **✓ işareti ve renkle** vurgulanır. Değerler eşitse işaret konmaz.

**Ne işe yarar:** "Neden Fransa değil de Katar?" sorusunu kriter kriter cevaplar. Örnekte Fransa'nın pazarı 30 kat büyük ve lojistiği daha iyi. Ama Fransa'daki %20 KDV, fiyatın bir kısmını kârdan alıyor. Katar ise KDV'siz olduğu için kâr ve risk tarafında öne geçiyor.

**Ne olursa:** Yalnızca 1 rota kalırsa bu kart gizlenir.

### C10. "Kayıtlı senaryolar"

**Ne gösterir:**
- Bir ad kutusu ve **"Bu senaryoyu kaydet"** düğmesi. Ad boş bırakılırsa "Seramik sofra ve mutfak eşyası · 35 $" gibi otomatik bir ad verilir.
- Altında kayıt tablosu. Sütunlar:
  - **Senaryo** (ad, ürün, tarih)
  - **Fiyat**, **Maliyet**, **Kur**
  - **Öncelik** (Dengeli / Kâr öncelikli / Özel…)
  - **Önerilen rota**, **Adet kârı**, **Zarar riski**, **Elenen**
  - **Yükle** ve **Sil** düğmeleri

**Nasıl okunur:** En kârlı senaryonun kâr hücresi vurgulanır. Örneğin "35 $ dengeli", "30 $ kâr öncelikli" ve "kur 45 olursa" diye kaydedilen denemeler yan yana karşılaştırılır.

**Ne olursa:**
- **Yükle'ye basılırsa:** O senaryonun girdileri ve öncelikleri geri gelir, analiz yeniden çalışır ve sayfa başa kayar.
- **Kayıtların saklandığı yer:** Kayıtlar **tarayıcıda** tutulur, en fazla 20 tane. Sayfa yenilense de kalırlar. Ancak tarayıcı verisi silinirse ya da başka bir bilgisayardan girilirse görünmezler.

### C11. "Daha fazla analiz" (3 sekme)

#### Sekme 1: "Elenen rotalar (4)"

- **Ne gösterir:** Elenen rotalar, eleyen kurala göre gruplanmış olarak listelenir. Her grubun başlığında kural ve kaç rota elediği yazar.
- **Seramik örneğinde:** Elenen 4 rotanın hepsi "Beklenen birim kâr negatif: bu fiyatla zarar edilir." kuralına takılır: Japonya · Amazon (−1,37 $), Avustralya · Amazon (−3,80 $), Avustralya · Etsy (−2,22 $) ve Avustralya · eBay (−3,30 $). Uzak bölgelerde kargo kârı yiyor.
- **Diğer olası kurallar:**
  - "Etsy yalnızca el yapımı/vintage ürünleri kabul eder."
  - "… gıda ürünlerinin satışına izin vermez."
  - "… aylık ücreti bütçenin %30'unu aşıyor."
- **Yöntem:** Kural tabanlı uzman sistem (EĞER–İSE).
- **Olmasaydı:** Kullanıcı "Avustralya neden listede yok?" diye sorardı. Bu sekme sistemi şeffaf yapar.

#### Sekme 2: "Öneri ne kadar sağlam?"

Bu sekmede bir grafik ve bir tablo vardır.

**a) Tornado (duyarlılık) grafiği**

- **Ne gösterir:** Her kriter için iki yatay çubuk vardır:
  - Kriterin ağırlığı **yarıya inerse** birinci rotanın en yakın rakibine puan farkı.
  - Ağırlık **iki katına çıkarsa** aynı fark.
- Kriterler etkilerine göre sıralıdır; en üstteki sonucu en çok etkileyendir.
- Dikey çizgi bugünkü farkı gösterir. Örnekte Katar, Fransa'nın **0,04 puan** önündedir.
- **Kesikli kırmızı çizgi** "Birinci değişir" sınırıdır.
- **Nasıl okunur:** Çubuk kırmızı çizginin soluna geçiyorsa, o kriterin ağırlığı değişince birinci rota değişir. Böyle kriterlerin adının başında **⚠** işareti çıkar.

**b) Duyarlılık tablosu**

- **Ne gösterir:**
  - Satırlar kriterler, sütunlar ağırlık çarpanlarıdır: ×0,5, ×0,75, ×1,25, ×1,5, ×2.
  - Hücrelerde o durumda **birinci olan rota** yazar.
  - Birinci değişmeyen hücreler sade, **değişen hücreler vurgulu** görünür.
- Tablonun üstündeki cümle: "Denemelerin %90 kadarında birinci değişmedi." Öneri kartındaki **sağlamlık** değeri buradan gelir.

**Ne olursa:**
- **Tek rota kalırsa:** Tornado grafiği gizlenir.
- **Hiç rota kalmazsa:** "Sıralanan rota olmadığı için bu analiz yapılamadı" yazar.

#### Sekme 3: "Yöntem ve veri"

| Parça | Ne gösterir |
|---|---|
| **Çekim (gravity) modeli tablosu** | Regresyon katsayıları ve p-değerleri. Okunuşu: mesafe arttıkça Türkiye'den alım azalır, pazar büyüdükçe artar. Ayrıntılar aşağıda. |
| **Ülke kümeleri (K-Means) tablosu** | 20 ülkenin makro benzerliğe göre 4 kümeye ayrılışı (siluet = 0,264). Bilgi amaçlıdır, **sıralamayı etkilemez**. |
| **Kullanılan yöntemler** | Sistemde çalışan yöntemlerin listesi. |
| **Veri kaynakları ve varsayımlar** | UN Comtrade, Dünya Bankası ve TCMB; statik oranların yaklaşık olduğu; ABD gümrük oranlarının doğrulanması gerektiği. |

Çekim modelinin değerleri (R² = 0,341, n = 3.220):

| Değişken | Katsayı | Not |
|---|---|---|
| ln(ülkenin ürün ithalatı) | +1,03 | Anlamlı |
| ln(İstanbul'a mesafe) | −1,06 | Anlamlı |
| Gümrük Birliği / STA | −0,15 | Anlamsız (p = 0,28) |
| ln(kişi başı GSYH) | −0,67 | Anlamlı |

---

## D. Sağ panel: seçili rotanın ayrıntısı

Geniş ekranda sağda sabit durur; telefonda sayfanın en altına iner. Bir rota seçilmeden önce "Rota ayrıntıları burada görünecek…" yazar.

### D1. Başlık

"Katar · Trendyol Global" ve "Uygunluk puanı **0,76** / 1".

### D2. "Neden bu sırada?"

- **Ne gösterir:** "Öne çıktığı kriterler: **Beklenen birim kâr, Talep büyümesi, Zarar olasılığı**. En zayıf yanı: **Kullanılmamış potansiyel**."
- **Nasıl hesaplanır:**
  - Her kriterin 0–1 puanı ağırlığıyla çarpılır.
  - En çok katkı veren 3 kriter, puanı 0,6'nın üstündeyse "öne çıkan" sayılır.
  - Ağırlığı anlamlı olup (en az %8) puanı 0,3'ün altında kalan en zayıf kriter "zayıf yan" olarak yazılır.

### D3. "Dikkat etmeniz gerekenler"

- **Ne gösterir:** Turuncu uyarı kutuları. Uyarı yoksa yeşil bir onay işareti çıkar; seramik ve Katar için uyarı yoktur.
- **Uyarı türleri:**

| Ürün türü | Uyarı |
|---|---|
| **Gıda** | ABD: FDA kaydı ve önceden bildirim · Kanada: CFIA · Suudi Arabistan: SFDA · Japonya: MHLW · Katar ve Kuveyt: ürün kaydı ve helal sertifikası · AB: sağlık sertifikası |
| **Kozmetik** | AB: CPNP bildirimi ve sorumlu kişi |
| **Elektronik** | AB: CE ve WEEE kaydı · İngiltere: UKCA · ABD ve Kanada: FCC |
| **Oyuncak** | AB: CE ve EN 71 testleri · ABD: CPSC ve CPC |
| **Dil** | Ülkenin dili ve İngilizce bilinmiyorsa ve pazaryerinin Türkçe desteği yoksa |
| **ABD** | Gümrük oranları sık değiştiği için doğrulama hatırlatması |

- **Yöntem:** Kural motoru. Uyarı **rotayı elemez**, yalnızca hatırlatır.

### D4. "Bu ülkede ürününüze talep var mı?" (çizgi grafiği)

**Ne gösterir:** 2015–2024 arası, yıllara göre üç çizgi:
- **Mor çizgi:** Ülkenin bu ürünü **dünyadan** ithal ettiği tutar (sol eksen, USD).
- **Gri çizgi:** Bunun **Türkiye'den** gelen kısmı (sağ eksen). Ölçek çok farklı olduğu için ayrı eksende gösterilir.
- **Turkuaz kesikli çizgi:** Gelecek 2 yılın **tahmini**.

**Altındaki 3 kutu:**
- **Yıllık büyüme tahmini:** Örnekte +%16,2. Yeşil artış, kırmızı düşüş demektir.
- **Geriye dönük test hatası (MAPE):** Model son 2 yılı görmeden tahmin yapsaydı ne kadar yanılırdı? Düşük değer güvenilir tahmin demektir.
- **Model:** Holt, sönümlü.

**Veri ve yöntem:** UN Comtrade yıllık ithalat verisi ve **Holt üstel düzeltme**.

**Nasıl okunur:**
- Mor çizgi yükseliyorsa pazar büyüyordur.
- Gri çizgi mora yakınsa Türkiye o ülkede zaten güçlüdür.
- Gri düşük, mor yüksekse pazar büyük ama Türkiye az satıyor demektir; bu bir fırsat olabilir.

**Ne olursa:**
- **MAPE çok yüksekse**, büyüme tahminine güvenilmemelidir. Seramik ve Katar örneğinde MAPE **%131**'dir: Katar küçük bir pazar ve ithalatı yıldan yıla çok dalgalanıyor. Bu yüzden +%16'lık büyüme tahmini temkinle okunmalıdır. Sunumda bu, "sistem tahminin ne kadar güvenilir olduğunu da söylüyor" diye anlatılabilir.
- **Veri yoksa:** "Bu ülke-ürün çifti için ticaret verisi yok" yazar.
- **Seri 5 yıldan kısaysa:** Tahmin çizilmez ve büyüme 0 kabul edilir.

### D5. "Bir adet satınca ne kadar kazanırsınız?" (kâr dökümü)

**Ne gösterir:** Fatura gibi satır satır bir döküm. Seramik ve Katar · Trendyol örneği:

| Satır | Örnek | Nasıl hesaplanır |
|---|---|---|
| Satış fiyatı (KDV dahil) | $35,00 | Kullanıcının girdiği değer |
| − KDV | $0,00 | Katar'da KDV %0. Almanya'da %19 olsaydı $5,59 düşerdi. |
| − Pazaryeri komisyonu ve ücreti | $6,30 | Fiyat × komisyon (Trendyol %18) + adet başı ücret |
| − Kargo | $12,80 | Körfez bölgesi: 8 $ + 6 $/kg × 0,8 kg |
| − Gümrük vergisi | $0,88 | (maliyet + kargo) × gümrük oranı (Katar sanayi ürünü %5) |
| − Aylık abonelik payı | $0,00 | Aylık ücret / kapasite; Trendyol'da aylık ücret yok |
| − Ürün maliyeti | $4,88 | 250 TL / 51,26 kur |
| **= Net kâr** | **$10,14 (marj %29)** | Yeşil kâr, kırmızı zarar demektir |

**Not:** Buradaki kâr, sabit değerlerle yapılan tek bir hesaptır ($10,14). Öneri kartındaki kâr ise 5.000 senaryonun **ortalamasıdır** ($10,08). Aradaki küçük fark bundan kaynaklanır.

**Veri:** Statik tablolar (KDV, gümrük, komisyon, kargo) ve TCMB kuru.

### D6. "Ne kadar risk var?" (histogram)

**Ne gösterir:** 5.000 senaryonun kâr dağılımı, sütun grafiği olarak.
- Yatay eksen kâr ($), sütunun yüksekliği o kâra düşen senaryo sayısıdır.
- **Kırmızı sütunlar** zarar edilen senaryolardır.
- Kesikli kırmızı çizgi 0 $ noktasını gösterir.

**Altındaki 3 kutu:**
- **Ortalama:** $10,08
- **%90 aralık:** $5,04 … $15,21
- **Zarar olasılığı:** %0. Bu değer %20'yi aşarsa kırmızı yazılır.

**Yöntem:** **Monte Carlo simülasyonu.** Her senaryoda üç şey rastgele değişir:
- Kur: ±%10 oynaklık
- Kargo ücreti: ±%15
- Satış fiyatı: ±%8 (indirim ve kampanya etkisi)

**Nasıl okunur:**
- Dağılım tamamen sıfırın sağındaysa risk yoktur; kırmızı alan büyüdükçe risk artar.
- Dar bir dağılım öngörülebilir kâr, geniş bir dağılım belirsiz kâr demektir.

### D7. "Kriter karnesi"

- **Ne gösterir:** 10 kriterin her biri için 0–1 puanı ve bir çubuk. Kriterin üzerine gelince açıklaması çıkar.
- **Nasıl okunur:** 1 = bu kriterde rotaların en iyisi, 0 = en kötüsü. Radar grafiğiyle aynı bilgiyi sayı olarak verir.

---

## E. PDF rapor ("Raporu indir")

Tarayıcının yazdırma penceresinde A4 bir rapor açılır; "PDF olarak kaydet" seçilir. Ekrandaki kartlar yerine sade, resmi bir düzen kullanılır.

| Bölüm | İçerik |
|---|---|
| 1. Girdiler | Ürün, HS kodu, fiyat, maliyet, kur, ağırlık, kapasite, bütçe, diller |
| 2. Öneri | Birinci rota, kâr, risk, sağlamlık, gerekçe |
| 3. İlk 5 rota | Skor, pazar büyüklüğü, talep büyümesi, beklenen kâr, zarar olasılığı |
| 4. Elenen rotalar | Rota ve elenme nedeni |
| 5. Kriter ağırlıkları | Kullanılan ağırlıklar |
| 6. Yöntem ve veri | Yöntemler ve kaynaklar |

**Olmasaydı:** Karar bir belgeye dönüşmez, bir ortağa ya da danışmana gösterilemezdi.

---

## F. Özet: hangi kutu hangi veriyle, hangi algoritmayla çalışıyor?

| Ekrandaki parça | Veri kaynağı | Algoritma / yöntem |
|---|---|---|
| Ürün arama, "uyum %" | Ürün listesi (161 kategori) | **TF-IDF + kosinüs benzerliği** |
| Elenen rotalar, "Dikkat etmeniz gerekenler" | Pazaryeri ve ülke tabloları, kullanıcı girdisi | **Kural tabanlı uzman sistem** (EĞER–İSE) |
| Kâr dökümü | KDV, gümrük, komisyon ve kargo tabloları, TCMB kuru | **Birim kâr modeli** |
| Adet başına kâr, zarar riski, %90 aralık, histogram | Kâr modeli ve belirsizlik varsayımları | **Monte Carlo** (5.000 senaryo) |
| "Ne olursa?" kartındaki başabaş cümlesi | Kâr modeli | **Başabaş analizi** |
| Talep grafiği, talep büyümesi, MAPE | UN Comtrade 2015–2024 | **Holt üstel düzeltme** |
| Rekabet gücü kriteri | UN Comtrade (Türkiye'den ve dünyadan ithalat) | **Göreli Pazar Payı (RMS)** |
| Kullanılmamış potansiyel kriteri, gravity tablosu | Comtrade, Dünya Bankası, mesafe | **Çekim modeli (EKK regresyonu)** |
| Ülke kümeleri tablosu | Dünya Bankası (GSYH, nüfus, internet, LPI), mesafe | **K-Means + siluet skoru** |
| Radar grafikleri, kriter karnesi | 10 kriter | **Min-max normalizasyon** (pazar ve potansiyelde log ölçek) |
| İkili karşılaştırma, CR | Kullanıcının yargıları | **AHP** (özvektör yöntemi, Saaty ölçeği) |
| Uygunluk puanı, sıralama, rota puanları grafiği, harita renkleri | 10 kriter ve ağırlıklar | **TOPSIS** |
| Önerinin sağlamlığı, tornado grafiği, duyarlılık tablosu | TOPSIS sonuçları | **Duyarlılık analizi** (50 deneme) |

**VIKOR, PROMETHEE ve ELECTRE kullanılmıyor.** Sıralama yalnızca TOPSIS ile yapılıyor. Ağırlıklar AHP ile ya da doğrudan kaydırıcılarla belirleniyor. Hoca sorarsa: "Kullanıcının kolay yorumlayacağı tek bir 0–1 puan istediğimiz için TOPSIS'i seçtik. VIKOR ikinci bir yöntem olarak eklenip iki sıralama karşılaştırılabilir."

### Veriler nereden geliyor?

- **UN Comtrade:** Ülkelerin 161 üründe dünyadan ve Türkiye'den yaptığı yıllık ithalat, 2015–2024. Toplam 63.395 satır.
- **Dünya Bankası:** Kişi başı GSYH, nüfus, internet kullanımı, Lojistik Performans Endeksi (LPI).
- **TCMB:** USD/TRY kuru (şu an 51,26).
- **Elle hazırlanmış yaklaşık tablolar:** KDV ve gümrük oranları, 11 pazaryerinin komisyon ve aylık ücretleri, 6 kargo bölgesinin ücret ve teslim süreleri. Gerçek başvuru öncesinde doğrulanmalıdır.
- **Kullanıcının girdikleri:** Fiyat, maliyet, ağırlık, kapasite, bütçe, diller, el yapımı bilgisi ve öncelikler.

Bu veriler analiz sırasında internetten çekilmez. Bir kez indirilip veritabanına yazılır; bu yüzden analiz 1–2 saniyede biter. Veriyi güncellemek için `etl.py` yeniden çalıştırılır.
