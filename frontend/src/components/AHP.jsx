import { useEffect, useMemo, useState } from "react";
import { Check } from "lucide-react";
import { api } from "../api.js";

// Kaydırıcı değeri s ∈ [-8, 8]: s > 0 ise soldaki kriter (s+1) kat önemli, s < 0 ise sağdaki.
const toRatio = (s) => (s >= 0 ? s + 1 : 1 / (1 - s));
const toStep = (ratio) => {
  const r = Math.min(9, Math.max(1 / 9, ratio));
  return r >= 1 ? Math.round(r) - 1 : 1 - Math.round(1 / r);
};

function describe(a, b, s) {
  if (s === 0) return "eşit önemde";
  return s > 0 ? `${a} ${s + 1} kat daha önemli` : `${b} ${1 - s} kat daha önemli`;
}

export default function AHP({ criteria, weights, onApply }) {
  const pairs = useMemo(
    () => criteria.flatMap((a, i) => criteria.slice(i + 1).map((b) => [a, b])),
    [criteria]
  );
  // Başlangıç: mevcut ağırlıkların oranları Saaty ölçeğine yuvarlanır (tutarlı bir matrisle başlar).
  const [steps, setSteps] = useState(() =>
    Object.fromEntries(pairs.map(([a, b]) => [`${a.key}|${b.key}`, toStep((weights[a.key] || 1) / (weights[b.key] || 1))]))
  );
  const [res, setRes] = useState(null);

  useEffect(() => {
    const idx = Object.fromEntries(criteria.map((c, i) => [c.key, i]));
    const n = criteria.length;
    const M = Array.from({ length: n }, () => Array(n).fill(1));
    for (const [k, s] of Object.entries(steps)) {
      const [a, b] = k.split("|");
      M[idx[a]][idx[b]] = toRatio(s);
      M[idx[b]][idx[a]] = 1 / toRatio(s);
    }
    const t = setTimeout(() => api.ahp(M).then(setRes).catch(() => setRes(null)), 150);
    return () => clearTimeout(t);
  }, [steps, criteria]);

  return (
    <div className="ahp">
      <div className="ahp-result">
        <div className="ahp-weights">
          {criteria.map((c, i) => (
            <div key={c.key} className="ahp-w">
              <span>{c.name}</span>
              <div className="bar"><i style={{ width: `${(res?.weights[i] ?? 0) * 250}%` }} /></div>
              <output>{res ? `%${(res.weights[i] * 100).toFixed(1).replace(".", ",")}` : "…"}</output>
            </div>
          ))}
        </div>
        <div className="ahp-cr">
          <span>Tutarlılık oranı (CR)</span>
          <b className={res && !res.consistent ? "neg" : "pos"}>{res ? res.cr.toFixed(3).replace(".", ",") : "…"}</b>
          <small>{res && !res.consistent ? "0,10'un üzerinde: karşılaştırmalar çelişkili, bazılarını gözden geçirin." : "0,10'un altında: karşılaştırmalar tutarlı."}</small>
          <small>λmax = {res ? res.lambda_max.toFixed(3).replace(".", ",") : "…"}</small>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!res || !res.consistent}
            onClick={() => onApply(Object.fromEntries(criteria.map((c, i) => [c.key, Math.round(res.weights[i] * 100)])))}
          >
            <Check size={16} strokeWidth={1.75} aria-hidden /> Ağırlıkları uygula
          </button>
        </div>
      </div>

      <div className="ahp-pairs" role="group" aria-label="İkili karşılaştırmalar">
        {pairs.map(([a, b]) => {
          const k = `${a.key}|${b.key}`;
          return (
            <div className="pair" key={k}>
              <span className={steps[k] > 0 ? "strong" : ""}>{a.name}</span>
              <input
                type="range"
                min="-8"
                max="8"
                step="1"
                value={-steps[k]}
                aria-label={`${a.name} ile ${b.name}: ${describe(a.name, b.name, steps[k])}`}
                onChange={(e) => setSteps((s) => ({ ...s, [k]: -Number(e.target.value) }))}
              />
              <span className={steps[k] < 0 ? "strong" : ""}>{b.name}</span>
              <small>{describe(a.name, b.name, steps[k])}</small>
            </div>
          );
        })}
      </div>
    </div>
  );
}
