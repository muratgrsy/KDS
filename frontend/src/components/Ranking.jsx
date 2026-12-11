import { motion } from "motion/react";
import { Award } from "lucide-react";
import { fmtUSD, fmtPct, fmtSigned } from "../format.js";

export default function Ranking({ rows, selected, onSelect }) {
  return (
    <>
      <div className="table-wrap">
        <table className="table ranking">
          <thead>
            <tr>
              <th scope="col">Sıra</th>
              <th scope="col">Ülke ve pazaryeri</th>
              <th scope="col">Uygunluk puanı</th>
              <th scope="col" className="num">Adet başına kâr</th>
              <th scope="col" className="num">Zarar riski</th>
              <th scope="col" className="num">Yıllık talep artışı</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <motion.tr
                layout
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                key={r.id}
                className={`rank-row ${i === 0 ? "is-best" : ""}`}
                aria-selected={selected === r.id}
                tabIndex={0}
                onClick={() => onSelect(r.id)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onSelect(r.id))}
              >
                <td><span className="rank">{i + 1}</span></td>
                <td className="route">
                  <b>{r.country}</b>
                  <small>{r.marketplace}</small>
                  {i === 0 && <span className="best"><Award size={13} strokeWidth={2} aria-hidden /> En iyi seçim</span>}
                </td>
                <td>
                  <div className="score">
                    <div className="bar"><i style={{ width: `${r.score * 100}%` }} /></div>
                    <output>{r.score.toFixed(2).replace(".", ",")}</output>
                  </div>
                </td>
                <td className="num">
                  <b className={r.monte_carlo.mean >= 0 ? "" : "neg"}>{fmtUSD(r.monte_carlo.mean)}</b>
                  <small className="range">{fmtUSD(r.monte_carlo.p5)} – {fmtUSD(r.monte_carlo.p95)}</small>
                </td>
                <td className="num"><span className={`risk ${r.monte_carlo.loss_prob > 0.2 ? "hi" : r.monte_carlo.loss_prob > 0.05 ? "mid" : "lo"}`}>{fmtPct(r.monte_carlo.loss_prob, 1)}</span></td>
                <td className={`num ${r.criteria.growth >= 0 ? "pos" : "neg"}`}>{fmtSigned(r.criteria.growth)}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
      <details className="explain">
        <summary>Bu tablo nasıl okunur?</summary>
        <dl>
          <div><dt>Uygunluk puanı</dt><dd>10 kriterin ağırlıklı birleşimi (TOPSIS). 1'e ne kadar yakınsa rota o kadar iyi.</dd></div>
          <div><dt>Adet başına kâr</dt><dd>KDV, komisyon, kargo, gümrük ve üretim maliyeti düşüldükten sonra kalan ortalama kâr. Altındaki aralık, senaryoların %90'ının düştüğü aralıktır.</dd></div>
          <div><dt>Zarar riski</dt><dd>Kur, kargo ve fiyat dalgalanmalarıyla hesaplanan 5.000 senaryodan kaçında zarar edildiği.</dd></div>
          <div><dt>Talep artışı</dt><dd>Ülkenin bu ürün için yaptığı ithalatın önümüzdeki iki yılda yıllık ne kadar artacağının tahmini.</dd></div>
        </dl>
      </details>
    </>
  );
}
