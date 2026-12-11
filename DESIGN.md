# Design

Karar paneli bir sevkiyat manifestosu gibi okunur: her satır bir rota (ülke + pazaryeri), her sayı kaynağıyla. Operate modu: sakin, yoğun, tanıdık bileşenler; vurgu rengi yalnızca seçim, birincil eylem ve skor için.

## Tokens (frontend/src/styles.css `:root`)

| Rol | Değer | Kullanım |
|---|---|---|
| `--ground` | #f5f6f8 | Sayfa zemini |
| `--panel` | #eceaf1 | Girdi paneli, tablo başlığı, ikinci nötr katman |
| `--surface` | #ffffff | Tablo, kart, detay paneli |
| `--ink` / `--ink-2` / `--ink-3` | #231531 / #43395a / #625a75 | Metin hiyerarşisi; üst bar, öneri kartı ve örnek kutusunun zemini `--ink` (koyu patlıcan) |
| `--line` / `--line-strong` | #dcd8e4 / #bdb6cb | 1px ayraçlar, form kenarları |
| `--accent` / `--accent-ink` / `--accent-tint` | #6b21a8 / #4a1772 / #f3e8fd | Mor: birincil düğme, adım numaraları, seçili satır, harita dolgusu |
| `--teal` / `--teal-ink` / `--teal-tint` / `--teal-on-dark` | #0f8c7e / #0b5e55 / #ddf4f0 / #7fe0d2 | Turkuaz: skor çubuğu, "En iyi seçim" etiketi, olumlu durumlar, koyu zemin üzerindeki vurgu |
| `--good` / `--bad` / `--warn` (+ `-tint`) | turkuaz / #b42323 / #7f5300 | Düşük risk ve büyüme, zarar, kural uyarıları |
| `--data-1` / `--data-3` | #581c87 / #8a8299 | Grafik serileri (gerçek / ikincil); tahmin serisi turkuaz kesikli |
| `--radius` | 6px | Tüm kutular; çipler 999px |
| `--ease` | cubic-bezier(0.16, 1, 0.3, 1) | 150–250ms durum geçişleri |

## Typography

- Fira Sans (400/500/600) arayüzün tamamı; `font-variant-numeric: tabular-nums` kök düzeyde.
- Fira Code yalnızca veri: HS kodları, skorlar, para tutarları, katsayılar.
- Ölçek sabit rem: gövde 15px, tablo 0.88rem, etiket 0.78–0.85rem, panel başlığı 1.2rem.

## Layout

- Kabuk: 320px girdi paneli | esnek ana sütun | 420px detay paneli. 1280px altında detay alta iner, 820px altında tek sütun.
- Ana sütun `container-type: inline-size`; ağırlık ızgarası, AHP ve öneri şeridi konteyner genişliğine göre kırılır.
- Sıra: öneri şeridi → Ele/Puanla/Sırala sayaç şeridi → sekmeler → (harita, ağırlıklar, sıralama tablosu).

## Components

- **Öneri şeridi:** `--ink` zemin, beyaz başlık cümlesi, tek ghost düğme (rapor).
- **Sıralama satırı:** `motion` layout animasyonu (220ms) ağırlık değişince yer değiştirir; seçili satır `--accent-tint`.
- **Harita:** d3-geo Equal Earth, hedef kuşağa kırpılmış; skor `--accent` dolgu opaklığıyla, İstanbul'dan seçili ülkeye kesikli büyük daire rota.
- **Ağırlık paneli:** `<details>` kapalı başlar, özet satırı en etkili 3 kriteri gösterir; segment kontrol Doğrudan / AHP.
- **Uyarılar:** tam tint zemin + ikon; tek kenar çizgisi kullanılmaz.
- İkonlar: lucide-react, 1.75 çizgi kalınlığı. Emoji yok.

## Print

`@media print` uygulama kabuğunu gizler, `.report` gerekçeli karar raporunu A4 olarak basar (tarayıcıdan PDF olarak kaydedilir).
