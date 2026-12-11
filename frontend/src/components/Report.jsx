import { fmtCompact, fmtPct, fmtSigned, fmtUSD } from "../format.js";

/** Yalnızca yazdırırken görünen gerekçeli karar raporu (tarayıcıdan PDF olarak kaydedilir). */
export default function Report({ meta, request, result, product }) {
  const top = result.ranking.slice(0, 5);
  const first = top[0];
  const total = Object.values(request.weights).reduce((a, b) => a + b, 0) || 1;
  const reasonGroups = result.eliminated.reduce((acc, e) => {
    const key = e.reasons[0];
    (acc[key] ||= []).push(`${e.country} · ${e.marketplace}`);
    return acc;
  }, {});

  return (
    <article className="report">
      <header>
        <h1>E-İhracat Hedef Pazar ve Pazaryeri Seçimi: Karar Raporu</h1>
        <p>{new Date().toLocaleDateString("tr-TR", { dateStyle: "long" })} · Veri güncelleme: {meta.etl_time} · USD/TRY {String(result.usd_try).replace(".", ",")}</p>
      </header>

      <section>
        <h2>1. Girdiler</h2>
        <table>
          <tbody>
            <tr><td>Ürün</td><td>HS {product.hs4} · {product.name_tr}{request.handmade ? " (el yapımı)" : ""}</td></tr>
            <tr><td>Satış fiyatı / birim maliyet</td><td>{fmtUSD(request.price_usd)} (KDV dahil) / {request.unit_cost_try} TL</td></tr>
            <tr><td>Paket ağırlığı, aylık kapasite, bütçe</td><td>{request.weight_kg} kg · {request.monthly_capacity} adet · {fmtUSD(request.monthly_budget_usd)}</td></tr>
            <tr><td>Destek dilleri</td><td>{request.languages.join(", ").toUpperCase()}</td></tr>
          </tbody>
        </table>
      </section>

      {first && (
        <section>
          <h2>2. Öneri</h2>
          <p>
            <b>{first.country} pazarında {first.marketplace}</b> üzerinden satış önerilir (TOPSIS skoru {first.score.toFixed(3).replace(".", ",")}).
            {first.reasons.strengths.length > 0 && <> Öne çıktığı kriterler: {first.reasons.strengths.join(", ")}.</>}
            {first.reasons.weakness && <> En zayıf yanı: {first.reasons.weakness}.</>}
            {" "}Beklenen birim kâr {fmtUSD(first.monte_carlo.mean)} (%90 aralık {fmtUSD(first.monte_carlo.p5)} – {fmtUSD(first.monte_carlo.p95)}),
            zarar olasılığı {fmtPct(first.monte_carlo.loss_prob, 1)}.
          </p>
          {first.warnings.length > 0 && <ul>{first.warnings.map((w) => <li key={w}>{w}</li>)}</ul>}
          {result.sensitivity && (
            <p>Duyarlılık: kriter ağırlıkları tek tek 0,5–2 katı arasında değiştirildiğinde denemelerin {fmtPct(result.sensitivity.stability)} kadarında birinci rota değişmedi.</p>
          )}
        </section>
      )}

      <section>
        <h2>3. İlk 5 rota</h2>
        <table>
          <thead><tr><th>#</th><th>Rota</th><th>Skor</th><th>Pazar büyüklüğü</th><th>Talep büyümesi</th><th>Beklenen kâr</th><th>Zarar olasılığı</th></tr></thead>
          <tbody>
            {top.map((r, i) => (
              <tr key={r.id}>
                <td>{i + 1}</td><td>{r.country} · {r.marketplace}</td><td>{r.score.toFixed(3).replace(".", ",")}</td>
                <td>{fmtCompact(r.criteria.market)}</td><td>{fmtSigned(r.criteria.growth)}</td>
                <td>{fmtUSD(r.monte_carlo.mean)}</td><td>{fmtPct(r.monte_carlo.loss_prob, 1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>4. Elenen rotalar ({result.eliminated.length})</h2>
        {Object.entries(reasonGroups).map(([reason, routes]) => (
          <p key={reason}><b>{reason}</b> {routes.join(", ")}</p>
        ))}
      </section>

      <section>
        <h2>5. Kriter ağırlıkları</h2>
        <table>
          <tbody>
            {meta.criteria.map((c) => (
              <tr key={c.key}><td>{c.name} ({c.benefit ? "fayda" : "maliyet"})</td><td>%{Math.round((request.weights[c.key] / total) * 100)}</td><td>{c.desc}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>6. Yöntem ve veri</h2>
        <p>
          Eleme kural tabanlı uzman sistemle; talep tahmini sönümlü Holt modeliyle; rekabet gücü göreli pazar payı endeksiyle;
          kullanılmamış potansiyel çekim modeliyle (EKK, R² = {meta.models.gravity.r2}); risk 5.000 senaryolu Monte Carlo ile;
          sıralama TOPSIS ile yapılmıştır. Gerçek veri: UN Comtrade (2015–2024), Dünya Bankası, TCMB. Pazaryeri komisyonları,
          kargo, KDV ve gümrük oranları yaklaşık statik değerlerdir. Bu rapor karar vericinin yerine geçmez; kararı destekler.
        </p>
      </section>
    </article>
  );
}
