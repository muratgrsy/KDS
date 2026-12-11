import { useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { Legend, PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip } from "recharts";
import { fmtCompact, fmtNum, fmtPct, fmtSigned, fmtUSD } from "../format.js";
import { SHORT } from "./Charts.jsx";

// Her kriterin ham değerini okunur biçime çevirir.
const FMT = {
  market: fmtCompact, growth: fmtSigned, rms: fmtNum, potential: fmtCompact, profit: fmtUSD,
  loss_prob: (v) => fmtPct(v, 1), lpi: fmtNum, delivery_days: (v) => `${fmtNum(v)} gün`,
  internet: (v) => (v == null ? "—" : `%${fmtNum(Math.round(v))}`), mp_fit: fmtNum,
};
// Kâr dökümü: fiyat gelir, diğerleri gider (düşük olan iyi).
const COSTS = [["vat", "KDV"], ["commission", "Komisyon"], ["shipping", "Kargo"], ["duty", "Gümrük"], ["fixed_fee", "Aylık ücret payı"], ["cost", "Ürün maliyeti"]];
const A_COLOR = "#6b21a8";
const B_COLOR = "#0f8c7e";

export default function Compare({ rows, criteria }) {
  const [ids, setIds] = useState([rows[0]?.id, rows[1]?.id]);
  const find = (id, fallback) => rows.find((r) => r.id === id) ?? rows[fallback];
  const a = find(ids[0], 0);
  const b = find(ids[1], 1);
  if (!a || !b) return <p className="prose">Karşılaştırmak için en az iki uygun rota gerekir.</p>;

  const rank = (r) => rows.indexOf(r) + 1;
  const name = (r) => `${r.country} · ${r.marketplace}`;
  const winner = (k) => {
    if (FMT[k](a.criteria[k]) === FMT[k](b.criteria[k])) return null; // ekranda aynı görünen değerde kazanan gösterme
    const d = a.normalized[k] - b.normalized[k];
    return Math.abs(d) < 0.005 ? null : d > 0 ? "a" : "b";
  };
  const wins = criteria.map((c) => winner(c.key));
  const aWins = wins.filter((w) => w === "a").length;
  const bWins = wins.filter((w) => w === "b").length;
  const radar = criteria.map((c) => ({ k: SHORT[c.key] ?? c.name, a: a.normalized[c.key], b: b.normalized[c.key] }));

  const picker = (slot, r) => (
    <label className={`cmp-pick ${slot}`}>
      <span className="cmp-dot" aria-hidden />
      <span className="sr-only">{slot === "a" ? "Birinci rota" : "İkinci rota"}</span>
      <select value={r.id} onChange={(e) => setIds((v) => (slot === "a" ? [e.target.value, v[1]] : [v[0], e.target.value]))}>
        {rows.map((x, i) => <option key={x.id} value={x.id}>{i + 1}. {name(x)}</option>)}
      </select>
    </label>
  );

  return (
    <div className="compare">
      <div className="cmp-bar">
        {picker("a", a)}
        <button type="button" className="btn btn-ghost cmp-swap" onClick={() => setIds([b.id, a.id])} aria-label="Rotaların yerini değiştir">
          <ArrowLeftRight size={16} strokeWidth={1.75} aria-hidden />
        </button>
        {picker("b", b)}
      </div>

      <p className="cmp-sum" aria-live="polite">
        {a.id === b.id ? "Aynı rotayı seçtiniz; karşılaştırmak için farklı bir rota seçin." : <>
          <b>{name(a)}</b> {aWins} kriterde, <b>{name(b)}</b> {bWins} kriterde önde.
          Toplam uygunlukta <b>{a.score >= b.score ? name(a) : name(b)}</b> daha iyi
          ({a.score.toFixed(2).replace(".", ",")} – {b.score.toFixed(2).replace(".", ",")}).
        </>}
      </p>

      <div className="cmp-grid">
        <div className="cmp-radar">
          <ResponsiveContainer>
            <RadarChart data={radar} outerRadius="62%">
              <PolarGrid stroke="#d6d1e2" />
              <PolarAngleAxis dataKey="k" tick={{ fontSize: 11, fill: "#43395a" }} />
              <Radar name={`${rank(a)}. ${name(a)}`} dataKey="a" stroke={A_COLOR} fill={A_COLOR} fillOpacity={0.18} strokeWidth={2} />
              <Radar name={`${rank(b)}. ${name(b)}`} dataKey="b" stroke={B_COLOR} fill={B_COLOR} fillOpacity={0.18} strokeWidth={2} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => v.toFixed(2).replace(".", ",")} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="table-wrap">
          <table className="cmp-table">
            <caption className="sr-only">İki rotanın kriter ve kâr karşılaştırması</caption>
            <thead>
              <tr><th scope="col">Kriter</th><th scope="col" className="ca">{rank(a)}. {a.country}<small>{a.marketplace}</small></th><th scope="col" className="cb">{rank(b)}. {b.country}<small>{b.marketplace}</small></th></tr>
            </thead>
            <tbody>
              {criteria.map((c, i) => (
                <tr key={c.key}>
                  <th scope="row">{c.name}<small>{c.benefit ? "yüksek iyi" : "düşük iyi"}</small></th>
                  <td data-win={wins[i] === "a" || undefined}>{FMT[c.key](a.criteria[c.key])}</td>
                  <td data-win={wins[i] === "b" || undefined}>{FMT[c.key](b.criteria[c.key])}</td>
                </tr>
              ))}
              <tr className="cmp-group"><th scope="rowgroup" colSpan={3}>Bir adetin kâr dökümü (sabit senaryo)</th></tr>
              <tr><th scope="row">Satış fiyatı</th><td>{fmtUSD(a.breakdown.price)}</td><td>{fmtUSD(b.breakdown.price)}</td></tr>
              {COSTS.map(([k, label]) => {
                const d = a.breakdown[k] - b.breakdown[k];
                return (
                  <tr key={k}>
                    <th scope="row">− {label}</th>
                    <td data-win={d < -0.005 || undefined}>{fmtUSD(a.breakdown[k])}</td>
                    <td data-win={d > 0.005 || undefined}>{fmtUSD(b.breakdown[k])}</td>
                  </tr>
                );
              })}
              <tr className="cmp-total">
                <th scope="row">= Kâr</th>
                <td data-win={a.breakdown.profit > b.breakdown.profit + 0.005 || undefined}>{fmtUSD(a.breakdown.profit)}</td>
                <td data-win={b.breakdown.profit > a.breakdown.profit + 0.005 || undefined}>{fmtUSD(b.breakdown.profit)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <p className="sec-help">Turkuaz zeminli ve ✓ işaretli hücre, o satırda daha iyi olan rotayı gösterir. Radar grafikte dışa yakın olan daha iyidir.</p>
    </div>
  );
}
