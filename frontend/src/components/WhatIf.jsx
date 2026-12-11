import { RotateCcw } from "lucide-react";
import { fmtNum, fmtUSD } from "../format.js";

// Kaydırılabilen girdiler: ilk analizdeki değerin oranı olarak alt/üst sınır.
const LEVERS = [
  { key: "price_usd", label: "Satış fiyatı", unit: "USD", lo: 0.5, hi: 1.5 },
  { key: "unit_cost_try", label: "Birim maliyet", unit: "TL", lo: 0.5, hi: 1.5 },
  { key: "usd_try", label: "Dolar kuru", unit: "TL", lo: 0.8, hi: 1.3 },
];

const signed = (v, digits = 0) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toLocaleString("tr-TR", { maximumFractionDigits: digits })}`;

export default function WhatIf({ form, setForm, base, first, row, eliminated, loading }) {
  // eliminated: elenen rotaların listesi; hiç rota kalmazsa başabaş bilgisi ilk önerilen rotadan gösterilir.
  const value = (k) => Number(form[k] || base.req[k]);
  const pct = (k) => (value(k) / base.req[k] - 1) * 100;
  const changed = LEVERS.some((l) => Math.abs(pct(l.key)) >= 0.5);
  const reset = () => setForm((f) => ({ ...f, ...Object.fromEntries(LEVERS.map((l) => [l.key, base.req[l.key]])) }));

  const profit = first?.monte_carlo.mean;
  const target = row ?? first ?? eliminated.find((e) => e.id === base.topId);
  const be = target?.break_even_price;
  const price = value("price_usd");

  return (
    <div className={loading ? "whatif busy" : "whatif"}>
      <div className="wi-levers">
        {LEVERS.map((l) => {
          const b = base.req[l.key];
          const p = pct(l.key);
          return (
            <div className="wi-lever" key={l.key}>
              <label htmlFor={`wi-${l.key}`}>
                {l.label}
                <span className="wi-val">{fmtNum(value(l.key))} {l.unit}
                  {Math.abs(p) >= 0.5 && <small className={p > 0 ? "up" : "down"}>{p > 0 ? "+" : "−"}%{Math.round(Math.abs(p))}</small>}
                </span>
              </label>
              <input id={`wi-${l.key}`} type="range" min={b * l.lo} max={b * l.hi} step={(b * (l.hi - l.lo)) / 100}
                value={value(l.key)} onChange={(e) => setForm((f) => ({ ...f, [l.key]: Number(Number(e.target.value).toFixed(2)) }))} />
              <span className="wi-scale" aria-hidden><span>{fmtNum(b * l.lo)}</span><span>Başlangıç {fmtNum(b)}</span><span>{fmtNum(b * l.hi)}</span></span>
            </div>
          );
        })}
        <button type="button" className="btn btn-ghost" onClick={reset} disabled={!changed}>
          <RotateCcw size={14} strokeWidth={1.75} aria-hidden /> Başlangıç değerlerine dön
        </button>
      </div>

      <div className="wi-out" aria-live="polite">
        <div className="wi-stat">
          <small>Önerilen rota</small>
          <b>{first ? `${first.country} · ${first.marketplace}` : "Kârlı rota kalmadı"}</b>
          {changed && (first?.id === base.topId
            ? <span className="wi-tag same">Değişmedi</span>
            : <span className="wi-tag diff">Değişti · önce {base.topLabel}</span>)}
        </div>
        <div className="wi-stat">
          <small>Adet başına beklenen kâr</small>
          <b className={profit < 0 ? "neg" : ""}>{fmtUSD(profit)}</b>
          {changed && profit != null && base.profit != null && <span className="wi-delta">önce {fmtUSD(base.profit)} ({signed(profit - base.profit, 2)} $)</span>}
        </div>
        <div className="wi-stat">
          <small>Elenen rota</small>
          <b>{eliminated.length}</b>
          {changed && <span className="wi-delta">önce {base.elim}</span>}
        </div>
        {target && (
          <p className="wi-be">
            <b>{target.country} · {target.marketplace}</b> rotasında zarar etmemek için satış fiyatı en az{" "}
            <b>{be == null ? "—" : fmtUSD(be)}</b> olmalı.
            {be != null && <> Şu anki fiyatınız bu sınırın <b>%{Math.abs(Math.round((price / be - 1) * 100))} {price >= be ? "üstünde" : "altında"}</b>.</>}
          </p>
        )}
      </div>
    </div>
  );
}
