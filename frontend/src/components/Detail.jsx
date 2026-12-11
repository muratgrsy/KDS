import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceLine,
} from "recharts";
import { api } from "../api.js";
import { fmtCompact, fmtNum, fmtPct, fmtSigned, fmtUSD } from "../format.js";

const axis = { fontSize: 11, fill: "#625a75" };

export default function Detail({ row, hs, criteria }) {
  const [demand, setDemand] = useState(null);

  useEffect(() => {
    if (!row) return;
    setDemand(null);
    api.country(row.iso3, hs).then((d) => setDemand(d.demand)).catch(() => setDemand({ history: [], forecast: [] }));
  }, [row?.iso3, hs]);

  if (!row) {
    return <div className="d-empty"><b>Rota ayrıntıları burada görünecek.</b> Analizden sonra tablodan ya da haritadan bir rota seçtiğinizde kâr dökümü, talep grafiği ve riskler bu panelde açılır.</div>;
  }

  const b = row.breakdown;
  const mc = row.monte_carlo;
  const series = demand
    ? [
        ...demand.history.map((h) => ({ year: h.year, world: h.world, turkey: h.turkey })),
        ...demand.forecast.map((f) => ({ year: f.year, forecast: f.value })),
      ]
    : [];
  // Tahmin çizgisi son gerçek noktadan başlasın
  if (demand?.history.length && demand.forecast.length) {
    const last = series[demand.history.length - 1];
    last.forecast = last.world;
  }
  const hist = mc.histogram.map((c, i) => ({ x: (mc.bins[i] + mc.bins[i + 1]) / 2, n: c }));

  return (
    <div>
      <header className="d-head">
        <h2>{row.country} · {row.marketplace}</h2>
        <p>Uygunluk puanı <b className="mono">{row.score.toFixed(2).replace(".", ",")}</b> / 1 · Haritada ve tabloda seçili rota</p>
      </header>

      <section className="d-sec">
        <h3>Neden bu sırada?</h3>
        <p className="prose">
          {row.reasons.strengths.length
            ? <>Öne çıktığı kriterler: <b>{row.reasons.strengths.join(", ")}</b>.</>
            : "Hiçbir kriterde belirgin biçimde öne çıkmıyor."}
          {row.reasons.weakness && <> En zayıf yanı: <b>{row.reasons.weakness}</b>.</>}
        </p>
      </section>

      <section className="d-sec">
        <h3>Dikkat etmeniz gerekenler</h3>
        <p className="sec-help">Kural motorunun bu ülke ve pazaryeri için hatırlattığı izin, kayıt ve destek gereklilikleri.</p>
        {row.warnings.length ? (
          <ul className="alerts">
            {row.warnings.map((w) => (
              <li key={w}><AlertTriangle size={14} strokeWidth={1.75} aria-hidden />{w}</li>
            ))}
          </ul>
        ) : (
          <ul className="alerts"><li className="good"><CheckCircle2 size={14} strokeWidth={1.75} aria-hidden />Bu rota için ek bir izin ya da kayıt uyarısı yok.</li></ul>
        )}
      </section>

      <section className="d-sec">
        <h3>Bu ülkede ürününüze talep var mı?</h3>
        <p className="sec-help">Ülkenin bu ürünü yıllar içinde dünyadan ne kadar satın aldığı (mor), Türkiye'den aldığı kısım (gri) ve gelecek 2 yılın tahmini (turkuaz).</p>
        {!demand ? (
          <div className="skeleton" style={{ height: 200 }} />
        ) : demand.history.length === 0 ? (
          <p className="note">Bu ülke-ürün çifti için ticaret verisi yok.</p>
        ) : (
          <>
            <div style={{ height: 210 }}>
              <ResponsiveContainer>
                <LineChart data={series} margin={{ top: 6, right: 8, left: 4, bottom: 0 }}>
                  <CartesianGrid stroke="#ebe8f0" vertical={false} />
                  <XAxis dataKey="year" tick={axis} tickLine={false} axisLine={{ stroke: "#dcd8e4" }} />
                  <YAxis yAxisId="w" tick={axis} tickFormatter={fmtCompact} width={58} tickLine={false} axisLine={false} />
                  <YAxis yAxisId="t" orientation="right" tick={axis} tickFormatter={fmtCompact} width={52} tickLine={false} axisLine={false} />
                  <Tooltip formatter={(v) => fmtCompact(v)} labelStyle={{ fontWeight: 600 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line yAxisId="w" dataKey="world" name="Dünyadan ithalat" stroke="#581c87" strokeWidth={2} dot={{ r: 2 }} />
                  <Line yAxisId="w" dataKey="forecast" name="Holt tahmini" stroke="#0f8c7e" strokeWidth={2} strokeDasharray="5 4" dot={{ r: 2 }} />
                  <Line yAxisId="t" dataKey="turkey" name="Türkiye'den (sağ eksen)" stroke="#8a8299" strokeWidth={1.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="stats">
              <div>Yıllık büyüme tahmini<b className={demand.growth >= 0 ? "pos" : "neg"}>{fmtSigned(demand.growth)}</b></div>
              <div>Geriye dönük test hatası<b>{demand.mape == null ? "—" : fmtPct(demand.mape, 1)}</b></div>
              <div>Model<b>Holt, sönümlü</b></div>
            </div>
            <span className="src">Kaynak: UN Comtrade. Hata: son 2 yıl dışarıda bırakılarak ölçülen MAPE.</span>
          </>
        )}
      </section>

      <section className="d-sec">
        <h3>Bir adet satınca ne kadar kazanırsınız?</h3>
        <p className="sec-help">Müşterinin ödediği fiyattan her kalem düşülerek size kalan tutar hesaplanır.</p>
        <div className="ledger">
          <div><span>Satış fiyatı (KDV dahil)</span><span>{fmtUSD(b.price)}</span></div>
          <div><span>KDV</span><span>−{fmtUSD(b.vat)}</span></div>
          <div><span>Pazaryeri komisyonu ve ücreti</span><span>−{fmtUSD(b.commission)}</span></div>
          <div><span>Kargo</span><span>−{fmtUSD(b.shipping)}</span></div>
          <div><span>Gümrük vergisi</span><span>−{fmtUSD(b.duty)}</span></div>
          <div><span>Aylık abonelik payı</span><span>−{fmtUSD(b.fixed_fee)}</span></div>
          <div><span>Ürün maliyeti</span><span>−{fmtUSD(b.cost)}</span></div>
          <div className="total"><span>Net kâr (marj {fmtPct(b.margin, 1)})</span><span className={b.profit >= 0 ? "pos" : "neg"}>{fmtUSD(b.profit)}</span></div>
        </div>
        <span className="src">Komisyon, kargo ve gümrük oranları yaklaşık statik değerlerdir.</span>
      </section>

      <section className="d-sec">
        <h3>Ne kadar risk var?</h3>
        <p className="sec-help">Kur, kargo ücreti ve satış fiyatı rastgele değiştirilerek 5.000 senaryo hesaplandı. Kırmızı çubuklar zarar edilen senaryolardır.</p>
        <div style={{ height: 160 }}>
          <ResponsiveContainer>
            <BarChart data={hist} margin={{ top: 4, right: 8, left: 4, bottom: 0 }} barCategoryGap={1}>
              <XAxis dataKey="x" type="number" domain={["dataMin", "dataMax"]} tick={axis} tickFormatter={(v) => `$${fmtNum(v)}`} tickLine={false} axisLine={{ stroke: "#dcd8e4" }} />
              <YAxis hide />
              <ReferenceLine x={0} stroke="#b42323" strokeDasharray="3 3" />
              <Tooltip formatter={(v) => [`${v} senaryo`, "Sıklık"]} labelFormatter={(v) => `Kâr ≈ ${fmtUSD(v)}`} />
              <Bar dataKey="n">
                {hist.map((h, i) => <Cell key={i} fill={h.x < 0 ? "#b42323" : "#6b21a8"} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="stats">
          <div>Ortalama<b>{fmtUSD(mc.mean)}</b></div>
          <div>%90 aralık<b>{fmtUSD(mc.p5)} … {fmtUSD(mc.p95)}</b></div>
          <div>Zarar olasılığı<b className={mc.loss_prob > 0.2 ? "neg" : ""}>{fmtPct(mc.loss_prob, 1)}</b></div>
        </div>
        <span className="src">5.000 senaryo: kur, kargo ücreti ve satış fiyatı rastgele dalgalandırıldı.</span>
      </section>

      <section className="d-sec">
        <h3>Kriter karnesi</h3>
        <p className="sec-help">Bu rotanın her kriterde diğer rotalara göre aldığı puan: 1 en iyi, 0 en kötü.</p>
        {criteria.map((c) => (
          <div className="crit" key={c.key} title={c.desc}>
            <span>{c.name}</span>
            <div className="bar"><i style={{ width: `${row.normalized[c.key] * 100}%` }} /></div>
            <output>{row.normalized[c.key].toFixed(2)}</output>
          </div>
        ))}
      </section>
    </div>
  );
}
