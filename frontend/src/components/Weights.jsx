import { useState } from "react";
import { SlidersHorizontal, RotateCcw } from "lucide-react";
import AHP from "./AHP.jsx";

// Hazır öncelik profilleri (0–40 ölçeğinde ham ağırlıklar; gönderirken normalize edilir).
const PRESETS = [
  { id: "kar", name: "Kâr öncelikli", w: { market: 10, growth: 8, rms: 6, potential: 5, profit: 35, loss_prob: 15, lpi: 5, delivery_days: 5, internet: 4, mp_fit: 7 } },
  { id: "risk", name: "Düşük risk", w: { market: 8, growth: 7, rms: 7, potential: 4, profit: 15, loss_prob: 30, lpi: 10, delivery_days: 10, internet: 4, mp_fit: 5 } },
  { id: "buyume", name: "Büyüyen pazar", w: { market: 22, growth: 22, rms: 10, potential: 14, profit: 12, loss_prob: 6, lpi: 4, delivery_days: 3, internet: 4, mp_fit: 3 } },
];

// Ağırlıklar hazır profillerden birine eşitse onun adı, değilse "Özel".
export function presetName(weights, criteria) {
  const defaults = Object.fromEntries(criteria.map((c) => [c.key, Math.round(c.weight * 100)]));
  const p = [{ name: "Dengeli", w: defaults }, ...PRESETS].find((x) => criteria.every((c) => x.w[c.key] === weights[c.key]));
  return p?.name ?? "Özel";
}

export default function Weights({ criteria, weights, setWeights }) {
  const [mode, setMode] = useState("sliders");
  const total = Object.values(weights).reduce((a, b) => a + b, 0) || 1;
  const defaults = Object.fromEntries(criteria.map((c) => [c.key, Math.round(c.weight * 100)]));
  const same = (w) => criteria.every((c) => w[c.key] === weights[c.key]);
  const presets = [{ id: "denge", name: "Dengeli (varsayılan)", w: defaults }, ...PRESETS];

  return (
    <div className="prefs">
      <div className="chips" role="group" aria-label="Hazır öncelikler">
        {presets.map((p) => (
          <button key={p.id} type="button" className="chip" aria-pressed={same(p.w)} onClick={() => setWeights(p.w)}>
            {p.name}
          </button>
        ))}
      </div>

      <details className="weights">
        <summary>
          <span className="w-title"><SlidersHorizontal size={16} strokeWidth={1.75} aria-hidden /> Kriterleri tek tek ayarla</span>
          <span className="w-open">Aç</span>
        </summary>

        <div className="w-bar">
          <div className="segmented" role="tablist" aria-label="Ağırlık belirleme yöntemi">
            <button type="button" role="tab" aria-selected={mode === "sliders"} onClick={() => setMode("sliders")}>Kaydırıcılar</button>
            <button type="button" role="tab" aria-selected={mode === "ahp"} onClick={() => setMode("ahp")}>İkili karşılaştırma (AHP)</button>
          </div>
          <button type="button" className="btn btn-ghost" onClick={() => setWeights(defaults)}>
            <RotateCcw size={14} strokeWidth={1.75} aria-hidden /> Varsayılana dön
          </button>
        </div>

        {mode === "sliders" ? (
          <div className="weight-grid">
            {criteria.map((c) => (
              <div className="weight" key={c.key} title={c.desc}>
                <label htmlFor={`w-${c.key}`}>
                  {c.name} <span className="dir">{c.benefit ? "yüksek iyi" : "düşük iyi"}</span>
                </label>
                <input id={`w-${c.key}`} type="range" min="0" max="40" value={weights[c.key]}
                  onChange={(e) => setWeights((w) => ({ ...w, [c.key]: Number(e.target.value) }))} />
                <output htmlFor={`w-${c.key}`}>%{Math.round((weights[c.key] / total) * 100)}</output>
              </div>
            ))}
          </div>
        ) : (
          <AHP criteria={criteria} weights={weights} onApply={(w) => { setWeights(w); setMode("sliders"); }} />
        )}
      </details>
    </div>
  );
}
