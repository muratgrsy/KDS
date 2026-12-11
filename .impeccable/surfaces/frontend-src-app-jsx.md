---
version: 1
slug: "frontend-src-app-jsx"
primary_target: "frontend/src/App.jsx"
related_targets: []
---

Scope: tek ekranlı karar paneli (frontend/src/App.jsx ve bileşenleri). Visitor mode: Operate.
Audience/job: ders jürisi, KOBİ senaryosunu canlı demoda izler; kararı ve arkasındaki modeli görmek ister.
Constraints: Türkçe, projeksiyonda okunur, yaklaşık değerler etiketli, internet gerektirmez.

## Direction contract

THESIS: Ekran bir sevkiyat manifestosu gibi okunur: her satır bir rota (ülke + pazaryeri), her sayı kaynağıyla. Kategorinin varsayılanı olan KPI kartı ızgarasını reddeder; ilk görünen şey sıralamanın kendisidir.

OWN-WORLD: Nötr soğuk zemin (#F5F6F8), koyu patlıcan mürekkep (#231531) metin ve koyu yüzeylerde (üst bar, öneri kartı), kenar paneli (#ECEAF1). Birincil vurgu mor (#6B21A8): düğmeler, adımlar, seçim, harita. İkincil vurgu turkuaz (#0F8C7E): skor çubukları, en iyi seçim, olumlu durumlar. 1px çizgiler, 8-12px köşe, gölge yalnızca açılır katmanlarda. Fira Sans arayüz, Fira Code yalnızca HS kodu ve sayısal veri için. Lucide ikonları 1.75 kalınlıkta.

STORY: Jüri ürünü yazar, sistem HS kodunu bulur; Ele → Puanla → Sırala şeridi kaç alternatifin elendiğini gösterir; ağırlık kaydırıcısı oynatılınca satırlar yer değiştirir; bir satır seçilince talep tahmini, kâr dökümü ve Monte Carlo dağılımı açılır.

FIRST VIEWPORT: Solda 320px girdi paneli (ürün arama + işletme girdileri + Analiz et). Ortada üstte Ele/Puanla/Sırala sayaç şeridi, altında sıralama tablosu (sıra, rota, skor çubuğu, kâr, zarar olasılığı, büyüme, gerekçe). Sağda 400px detay paneli seçili satır için. Birincil eylem: girdi panelinin altındaki "Analiz et".

FORM: App shell + filtrelenebilir tablo + detay paneli (sıralı listede 1.). seed: none (roll atlandı: Operate ekranı, kullanıcı doğrudan kuruluma başlamayı onayladı). İmza etkileşimi: ağırlık değişince satırların FLIP animasyonuyla yeni sıralarına kayması (200ms, ease-out).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
