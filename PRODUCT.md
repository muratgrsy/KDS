# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React (JavaScript) arayüz, Recharts grafikler; FastAPI (Python) backend, SQLite veri deposu. Vite geliştirme sunucusu `/api` isteklerini backend'e (port 8000) yönlendirir.

## Users

Birincil kitle: Karar Destek Sistemleri dersinin hocası ve jürisi. Uygulama canlı demoda, e-ihracata başlayan bir Türk KOBİ sahibinin senaryosu üzerinden gösterilir. Jüri hem kararın kendisini hem de arkasındaki model ve verinin gerçekliğini görmek ister.

## Product Purpose

E-ihracata başlayan KOBİ için "hangi ülkede, hangi pazaryerinde satmalıyım?" kararını destekler. Ele → Puanla → Sırala akışı: kural tabanlı eleme, gerçek veriden hesaplanan kriterler, TOPSIS ile sıralama, gerekçeli öneri. Karar vericinin yerine geçmez; ağırlıkları değiştirerek senaryo denemesine izin verir.

## Positioning

Ülke ve pazaryeri birlikte, ürüne ve işletmenin bütçe/kapasitesine göre seçilir. Kriter puanları elle girilmez; UN Comtrade, Dünya Bankası ve TCMB verisinden algoritmalarla (Holt tahmini, göreli pazar payı, çekim modeli, Monte Carlo) hesaplanır.

## Operating Context

Projeksiyonla sınıfta, masaüstü tarayıcıda demo. Akış: ürün tanımı (serbest metin → HS kodu eşleme) ve işletme girdileri → sıralama ve ağırlık kaydırıcıları → ülke/pazaryeri detayı (talep tahmini, kâr dökümü, risk dağılımı) → duyarlılık analizi.

## Capabilities and Constraints

- 12 ülke, 7 pazaryeri, 22 HS4 ürün grubu (data/static).
- 10 kriter; varsayılan ağırlıklar backend `engine.py` içinde.
- Pazaryeri komisyonları, kargo bölge ücretleri, KDV ve gümrük oranları yaklaşık statik değerlerdir; arayüz bunu gizlememeli.
- Veri ETL ile bir kez çekilir; demo sırasında internet gerekmez.
- Açık karar: PDF rapor çıktısı ve dünya haritası henüz yapılmadı.

## Evidence on Hand

Gerçek veri: UN Comtrade 2015–2024 ithalatı, Dünya Bankası göstergeleri, TCMB USD/TRY kuru (backend/data/kds.db). Sunumdaki ülke puanları temsilidir; uygulamada temsili puan gösterilmez. Kullanıcı yorumu, müşteri veya başarı iddiası yoktur, uydurulmamalı.

## Product Principles

1. Her sayı kaynağını ve yöntemini gösterir; jüri "bu nereden geliyor?" diye sormak zorunda kalmamalı.
2. Öneri her zaman gerekçesiyle gelir: güçlü yönler, zayıf yön, elenme nedeni.
3. Karar verici kontrolde: ağırlıklar ve varsayımlar değiştirilebilir, sonuç anında güncellenir.
4. Yaklaşık değerler yaklaşık olarak etiketlenir.

## Accessibility & Inclusion

Arayüz dili Türkçe. Projeksiyonda okunabilirlik için yeterli kontrast ve yazı boyutu.
