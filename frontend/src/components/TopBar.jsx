import { useEffect, useState } from "react";
import { BookOpen, Check, Compass, Type, X } from "lucide-react";

const GLOSSARY = [
  ["Rota", "Bir ülke ile bir pazaryerinin birlikte seçimi. Örneğin Almanya + Amazon. Sistem tüm olası rotaları karşılaştırır."],
  ["HS kodu", "Ürünlerin gümrükte sınıflandırıldığı uluslararası kod. Ticaret verileri bu koda göre tutulur."],
  ["Eleme (kural motoru)", "EĞER–İSE kurallarıyla uygun olmayan rotaları çıkarır: el yapımı olmayan ürün için Etsy, zarar ettiren fiyat gibi."],
  ["TOPSIS", "Her rotanın, tüm kriterlerde en iyi olan hayali rotaya ne kadar yakın olduğunu ölçer. 1'e yakın skor daha iyidir."],
  ["AHP", "Kriterleri ikişer ikişer karşılaştırarak ağırlık üreten yöntem. Tutarlılık oranı (CR) 0,10'un altında olmalıdır."],
  ["Talep büyümesi (Holt)", "Ülkenin son 10 yıllık ithalatından, önümüzdeki 2 yılın tahmin edilen yıllık büyümesi."],
  ["Türkiye'nin rekabet gücü", "Türkiye'nin o ülkedeki ürün payının, genel ticaret payına oranı. 1'den büyükse Türkiye bu üründe güçlüdür."],
  ["Kullanılmamış potansiyel", "Çekim modelinin öngördüğü Türkiye ihracatı ile gerçekleşen arasındaki fark. Büyükse pazarda boşluk vardır."],
  ["Monte Carlo", "Kur, kargo ve fiyat rastgele değiştirilerek 5.000 senaryo hesaplanır; zarar olasılığı buradan çıkar."],
  ["Duyarlılık analizi", "Ağırlıklar değişince önerinin değişip değişmediğini sınar. Yüksek istikrar, önerinin sağlam olduğunu gösterir."],
];

export default function TopBar({ phase }) {
  const [large, setLarge] = useState(() => {
    try { return localStorage.getItem("kds-large") === "1"; } catch { return false; }
  });
  useEffect(() => {
    document.documentElement.classList.toggle("large-text", large);
    try { localStorage.setItem("kds-large", large ? "1" : "0"); } catch { /* özel pencere */ }
  }, [large]);

  const steps = ["Bilgileri girin", "Pazarlar karşılaştırılır", "Kararı inceleyin"];

  return (
    <header className="topbar">
      <div className="tb-brand">
        <Compass size={26} strokeWidth={1.75} aria-hidden />
        <div>
          <h1>E-İhracat Pusulası</h1>
          <p>Hedef ülke ve pazaryeri seçimi için karar destek sistemi</p>
        </div>
      </div>

      <ol className="tb-steps" aria-label="İlerleme">
        {steps.map((s, i) => (
          <li key={s} data-state={i < phase ? "done" : i === phase ? "current" : "todo"} aria-current={i === phase ? "step" : undefined}>
            <span className="dot" aria-hidden>{i < phase ? <Check size={12} strokeWidth={3} /> : i + 1}</span>{s}
          </li>
        ))}
      </ol>

      <div className="tb-actions">
        <button type="button" className="tb-btn" aria-pressed={large} onClick={() => setLarge((v) => !v)}>
          <Type size={16} strokeWidth={1.75} aria-hidden /> {large ? "Normal yazı" : "Büyük yazı"}
        </button>
        <button type="button" className="tb-btn" popovertarget="glossary">
          <BookOpen size={16} strokeWidth={1.75} aria-hidden /> Terimler
        </button>
      </div>

      <div id="glossary" popover="auto" className="glossary" aria-label="Terimler sözlüğü">
        <div className="g-head">
          <h2>Bu sistemde geçen terimler</h2>
          <button type="button" className="icon-btn" popovertarget="glossary" popovertargetaction="hide" aria-label="Kapat">
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>
        <dl>
          {GLOSSARY.map(([t, d]) => (
            <div key={t}><dt>{t}</dt><dd>{d}</dd></div>
          ))}
        </dl>
      </div>
    </header>
  );
}
