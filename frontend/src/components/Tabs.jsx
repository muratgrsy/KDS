import { fmtPct, fmtUSD } from "../format.js";

export function Eliminated({ rows }) {
  if (!rows.length) return <p className="prose">Kural motoru hiçbir rotayı elemedi.</p>;
  // Aynı kurala takılan rotalar tek grupta; kâr kuralı rotaya özel tutar içerdiği için ayrı kalır.
  const groups = rows.reduce((acc, r) => {
    const key = r.reasons[0].startsWith("Beklenen birim kâr") ? "Beklenen birim kâr negatif: bu fiyatla zarar edilir." : r.reasons[0];
    (acc[key] ||= []).push(r);
    return acc;
  }, {});
  return (
    <div className="rule-groups">
      <p className="prose">Eleme, kural tabanlı uzman sistemle yapılır. Her grup bir kuralı ve ona takılan rotaları gösterir.</p>
      {Object.entries(groups).map(([rule, list]) => (
        <section className="rule" key={rule}>
          <h3>{rule} <span className="count">{list.length} rota</span></h3>
          <ul className="route-chips">
            {list.map((r) => (
              <li key={r.id} title={r.reasons.join(" ")}>
                {r.country} · {r.marketplace}
                {r.reasons[0].startsWith("Beklenen") && <span className="neg mono"> {fmtUSD(r.monte_carlo.mean)}</span>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

// Tornado: her kriterin ağırlığı yarıya inince / iki katına çıkınca birincinin rakibine farkı nasıl değişir?
function Tornado({ sens, criteria }) {
  const pts = (v) => v * 100; // TOPSIS puan farkını 100'lük ölçekte göster
  const fmt = (v) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(pts(v)).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}`;
  const rows = sens.criteria.map((c) => {
    const lo = c.runs.find((r) => r.factor === 0.5).lead;
    const hi = c.runs.find((r) => r.factor === 2).lead;
    return { key: c.key, name: criteria.find((x) => x.key === c.key).name, lo, hi, flips: lo < 0 || hi < 0 };
  }).sort((a, b) => Math.abs(b.hi - b.lo) - Math.abs(a.hi - a.lo));

  const base = sens.base_lead;
  const vals = rows.flatMap((r) => [r.lo, r.hi]).concat(base, 0);
  const [min, max] = [Math.min(...vals), Math.max(...vals)];
  const pad = (max - min) * 0.08 || 0.01;
  const W = 680, L = 190, R = W - 24, ROW = 30, TOP = 34, H = TOP + rows.length * ROW + 30;
  const x = (v) => L + ((v - (min - pad)) / (max - min + 2 * pad)) * (R - L);
  const bar = (v, cls) => {
    const [a, b] = [x(base), x(v)].sort((p, q) => p - q);
    return <rect className={cls} x={a} width={Math.max(b - a, 1.5)} height={10} rx={3} />;
  };

  return (
    <figure className="tornado">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Duyarlılık (tornado) grafiği: kriter ağırlıkları değişince birinci rotanın rakibine farkı">
        <line className="t-zero" x1={x(0)} x2={x(0)} y1={TOP - 12} y2={H - 26} />
        <text className="t-zero-label" x={x(0)} y={TOP - 18} textAnchor="middle">Birinci değişir</text>
        <line className="t-base" x1={x(base)} x2={x(base)} y1={TOP - 12} y2={H - 26} />
        <text className="t-base-label" x={x(base)} y={H - 10} textAnchor="middle">Şu anki fark {fmt(base)}</text>
        {rows.map((r, i) => (
          <g key={r.key} transform={`translate(0 ${TOP + i * ROW})`}>
            <text className={r.flips ? "t-name flip" : "t-name"} x={L - 10} y={14} textAnchor="end">{r.flips ? "⚠ " : ""}{r.name}</text>
            {bar(r.lo, "t-lo")}
            <g transform="translate(0 11)">{bar(r.hi, "t-hi")}</g>
            <title>{`${r.name}: ağırlık yarıya inerse fark ${fmt(r.lo)}, iki katına çıkarsa ${fmt(r.hi)} puan`}</title>
          </g>
        ))}
      </svg>
      <figcaption>
        <span className="key"><i className="k-lo" />Ağırlık yarıya inerse</span>
        <span className="key"><i className="k-hi" />Ağırlık iki katına çıkarsa</span>
        <span className="muted">Kesikli kırmızı çizginin soluna geçen çubuk, birinci rotayı değiştirir.</span>
      </figcaption>
    </figure>
  );
}

export function Sensitivity({ sens, criteria, label }) {
  const factors = sens.criteria[0].runs.map((r) => r.factor);
  return (
    <>
      {sens.base_lead != null && (
        <>
          <p className="prose">
            <b>Duyarlılık grafiği.</b> Birinci rotanın en yakın rakibine puan farkı, her kriterin ağırlığı yarıya inince ve
            iki katına çıkınca nasıl değişiyor? En üstteki kriter sonucu en çok etkileyendir; ⚠ işaretli kriterlerde birinci rota değişebilir.
          </p>
          <Tornado sens={sens} criteria={criteria} />
        </>
      )}
      <p className="prose">
        Her kriterin ağırlığı tek tek 0,5 ile 2 katı arasında değiştirildi. Vurgulu hücrelerde birinci sıradaki rota
        değişiyor. Şu anki birinci: <b>{label(sens.base_top)}</b>. Denemelerin {fmtPct(sens.stability)} kadarında birinci değişmedi.
      </p>
      <div className="table-wrap">
        <table className="table sens">
          <thead>
            <tr><th>Kriter</th>{factors.map((f) => <th key={f}>Ağırlık ×{String(f).replace(".", ",")}</th>)}</tr>
          </thead>
          <tbody>
            {sens.criteria.map((c) => (
              <tr key={c.key}>
                <td>{criteria.find((x) => x.key === c.key).name}</td>
                {c.runs.map((r) => (
                  <td key={r.factor} className={r.top === sens.base_top ? "cell-same" : "cell-diff"}>{label(r.top)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

const COEF_NAMES = {
  const: "Sabit",
  ln_market: "ln(ülkenin toplam ürün ithalatı)",
  ln_distance: "ln(İstanbul'a mesafe)",
  agreement: "Gümrük Birliği / STA",
  ln_gdp_pc: "ln(kişi başı GSYH)",
};

export function Models({ meta }) {
  const g = meta.models.gravity;
  const cl = meta.models.clusters;
  const groups = Object.entries(cl.labels).reduce((acc, [iso, k]) => ({ ...acc, [k]: [...(acc[k] || []), iso] }), {});
  const name = Object.fromEntries(meta.countries.map((c) => [c.iso3, c.name_tr]));
  return (
    <div className="cards2">
      <section className="block">
        <h3>Çekim (gravity) modeli, EKK regresyonu</h3>
        <p className="prose">
          ln(Türkiye'den ithalat) bağımlı değişken; {g.n} ülke-ürün gözlemi. R² = <b className="mono">{g.r2}</b>.
          Öngörülen değerin gerçekleşeni aştığı kısım "kullanılmamış potansiyel" kriterine girer.
        </p>
        <table className="table">
          <thead><tr><th>Değişken</th><th className="num">Katsayı</th><th className="num">p-değeri</th></tr></thead>
          <tbody>
            {Object.keys(g.coef).map((k) => (
              <tr key={k}>
                <td>{COEF_NAMES[k] ?? k}</td>
                <td className="num mono">{g.coef[k].toFixed(3)}</td>
                <td className={`num mono ${g.pvalues[k] < 0.05 ? "" : "muted"}`}>{g.pvalues[k].toFixed(4)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="block">
        <h3>Ülke kümeleri, K-Means</h3>
        <p className="prose">
          Kişi başı GSYH, internet kullanımı, LPI, mesafe ve nüfus standartlaştırılıp kümelendi. Küme sayısı siluet
          skoruyla seçildi: k = <b className="mono">{cl.k}</b>, siluet = <b className="mono">{cl.silhouette}</b>.
        </p>
        <table className="table">
          <thead><tr><th>Küme</th><th>Ülkeler</th></tr></thead>
          <tbody>
            {Object.entries(groups).map(([k, isos]) => (
              <tr key={k}><td className="mono">{Number(k) + 1}</td><td>{isos.map((i) => name[i]).join(", ")}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="block">
        <h3>Kullanılan yöntemler</h3>
        <table className="table">
          <tbody>
            <tr><td>Ürün → HS kodu</td><td>TF-IDF (karakter 3–5 gram) + kosinüs benzerliği</td></tr>
            <tr><td>Eleme</td><td>Kural tabanlı uzman sistem (EĞER–İSE)</td></tr>
            <tr><td>Talep tahmini</td><td>Sönümlü trendli Holt üstel düzeltme</td></tr>
            <tr><td>Rekabet gücü</td><td>Göreli pazar payı (Balassa tipi)</td></tr>
            <tr><td>Potansiyel</td><td>Çekim modeli, EKK</td></tr>
            <tr><td>Risk</td><td>Monte Carlo, 5.000 senaryo</td></tr>
            <tr><td>Sıralama</td><td>TOPSIS + ağırlık duyarlılık analizi</td></tr>
          </tbody>
        </table>
      </section>
      <section className="block">
        <h3>Veri kaynakları ve varsayımlar</h3>
        <p className="prose">
          Gerçek veri: UN Comtrade ithalat istatistikleri (2015–2024), Dünya Bankası göstergeleri, TCMB USD/TRY kuru
          ({meta.usd_try_date}). Yaklaşık statik değerler: pazaryeri komisyonları, kargo bölge ücretleri, KDV ve gümrük
          oranları (backend/data/static). ABD gümrük oranları 2025'ten beri sık değiştiği için doğrulanmalıdır.
        </p>
      </section>
    </div>
  );
}
