import { useCallback, useEffect, useRef, useState } from "react";
import { Filter, Scale, ListOrdered, Printer, Plane, Database, ArrowLeft, Table2, Map as MapIcon } from "lucide-react";
import { api } from "./api.js";
import { EXAMPLES } from "./examples.js";
import TopBar from "./components/TopBar.jsx";
import InputPanel, { isValid } from "./components/InputPanel.jsx";
import Weights from "./components/Weights.jsx";
import Ranking from "./components/Ranking.jsx";
import Detail from "./components/Detail.jsx";
import RouteMap from "./components/RouteMap.jsx";
import Report from "./components/Report.jsx";
import { Eliminated, Models, Sensitivity } from "./components/Tabs.jsx";
import { fmtPct, fmtUSD } from "./format.js";
import { motion } from "motion/react";
import GlassMap from "./components/GlassMap.jsx";
import WhatIf from "./components/WhatIf.jsx";
import Compare from "./components/Compare.jsx";
import Scenarios from "./components/Scenarios.jsx";
import { ScoreBars, CriteriaRadar } from "./components/Charts.jsx";
import BlurText from "./components/bits/BlurText.jsx";
import CountUp from "./components/bits/CountUp.jsx";

const HOW = [
  [Filter, "Ele", "Ürününüze, bütçenize ya da kârlılığa uymayan rotalar çıkarılır."],
  [Scale, "Puanla", "Kalan rotalar kâr, risk, talep ve lojistik gibi 10 kritere göre puanlanır."],
  [ListOrdered, "Sırala", "En uygun rota en üstte, nedenleriyle birlikte gösterilir."],
];

const DEFAULT_FORM = {
  hs: null, usd_try: "", handmade: false, languages: ["tr", "en"],
  price_usd: "", unit_cost_try: "", weight_kg: "", monthly_capacity: "", monthly_budget_usd: "",
};

export default function App() {
  const [meta, setMeta] = useState(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [query, setQuery] = useState("");
  const [step, setStep] = useState(0);
  const [weights, setWeights] = useState(null);
  const [result, setResult] = useState(null);
  const [request, setRequest] = useState(null); // sonucu üreten girdiler (rapor ve detay için)
  const [screen, setScreen] = useState("form");
  const [selected, setSelected] = useState(null);
  const [view, setView] = useState("table");
  const [tab, setTab] = useState("eliminated");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [base, setBase] = useState(null);
  const rebase = useRef(false); // kayıtlı senaryo yüklenince "Ne olursa?" başlangıcı yenilensin

  useEffect(() => {
    api.meta()
      .then((m) => {
        setMeta(m);
        setWeights(Object.fromEntries(m.criteria.map((c) => [c.key, Math.round(c.weight * 100)])));
        setForm((f) => ({ ...f, usd_try: m.usd_try ? Number(m.usd_try.toFixed(4)) : "" }));
      })
      .catch(() => setError("Sunucuya ulaşılamadı. Backend'i başlatın: uvicorn main:app --port 8000"));
  }, []);

  const run = useCallback(async (f = form) => {
    if (!f.hs || !isValid(f) || !weights) return;
    setLoading(true);
    setError(null);
    const total = Object.values(weights).reduce((a, b) => a + b, 0) || 1;
    const payload = {
      ...f,
      price_usd: Number(f.price_usd),
      unit_cost_try: Number(f.unit_cost_try),
      weight_kg: Number(f.weight_kg),
      monthly_capacity: Math.round(Number(f.monthly_capacity)),
      monthly_budget_usd: Number(f.monthly_budget_usd),
      usd_try: f.usd_try === "" ? null : Number(f.usd_try),
      weights: Object.fromEntries(Object.entries(weights).map(([k, v]) => [k, v / total])),
    };
    try {
      // İlk analizde aşama animasyonu görünsün diye en az 1,6 sn bekle; öncelik değişikliklerinde beklemez.
      const [r] = await Promise.all([api.analyze(payload), new Promise((ok) => setTimeout(ok, screen === "form" ? 1600 : 0))]);
      setRequest(payload);
      setResult(r);
      // "Ne olursa?" kıyaslaması için formdan gelen ilk analiz başlangıç noktası olarak saklanır.
      if (screen === "form" || rebase.current) {
        rebase.current = false;
        const t = r.ranking[0];
        setBase({ req: { ...payload, usd_try: r.usd_try }, topId: t?.id ?? null, topLabel: t ? `${t.country} · ${t.marketplace}` : "kârlı rota yok",
          profit: t?.monte_carlo.mean ?? null, elim: r.eliminated.length });
      }
      // Yeni analizde ilk rota seçilir; yalnızca öncelik değişince kullanıcının seçimi korunur.
      setSelected((s) => (screen === "results" && r.ranking.some((x) => x.id === s) ? s : r.ranking[0]?.id ?? null));
      setScreen((s) => {
        if (s !== "results") window.scrollTo(0, 0);
        return "results";
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [form, weights, screen]);

  // Sonuç ekranında öncelikler, "Ne olursa?" sürgüleri ya da yüklenen senaryo değişince analiz kendiliğinden yenilenir.
  useEffect(() => {
    if (!result || screen !== "results") return;
    const t = setTimeout(() => run(), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weights, form]);

  const loadScenario = (s) => {
    rebase.current = true;
    setQuery(s.query);
    setWeights(s.weights);
    setForm(s.form);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Örnek işletme: formu doldurur ve analizi tek tıkla çalıştırır.
  const loadExample = (ex) => {
    const f = { ...form, ...ex.form, hs: ex.hs };
    setQuery(ex.query);
    setForm(f);
    setStep(2);
    run(f);
  };

  const label = (id) => {
    const r = result?.ranking.find((x) => x.id === id);
    return r ? `${r.country} · ${r.marketplace}` : id;
  };
  const row = result?.ranking.find((x) => x.id === selected);
  const total = result ? result.ranking.length + result.eliminated.length : 0;
  const product = meta && request && meta.products.find((p) => p.hs4 === request.hs);
  const top = result?.ranking ?? [];
  const first = top[0];
  const pick = (id) => {
    setSelected(id);
    if (window.matchMedia("(max-width: 1199px)").matches) document.getElementById("detail")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <a className="skip" href="#main">İçeriğe atla</a>
      <GlassMap points={meta?.countries ?? []} />
      <div className="app">
        <TopBar phase={screen === "results" ? 2 : loading ? 1 : 0} />

        {screen === "form" ? (
          <main className="start" id="main">
            <section className="start-intro">
              <div className="hero-title" role="heading" aria-level={2}>
                <BlurText text="İhracata nereden başlamalı?" animateBy="words" delay={140} trigger="load" />
              </div>
              <motion.p className="lead" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
                Üç kısa soruyu cevaplayın. Sistem {meta ? `${meta.countries.length} ülke ve ${meta.marketplaces.length} pazaryerinden oluşan ${meta.marketplaces.reduce((n, m) => n + m.countries.length, 0)}` : "onlarca"} satış
                rotasını gerçek ticaret verisiyle karşılaştırsın, size en uygununu gerekçesiyle önersin.
              </motion.p>
              <ol className="how">
                {HOW.map(([Icon, title, text], i) => (
                  <motion.li key={title} className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 + i * 0.12, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
                    <Icon size={20} strokeWidth={1.75} aria-hidden /><div><b>{title}</b><span>{text}</span></div>
                  </motion.li>
                ))}
              </ol>
              <div className="examples card card-dark">
                <p>Acele mi? Örnek bir işletmeyle tek tıkla deneyin:</p>
                <div className="chips">
                  {EXAMPLES.map((ex) => (
                    <button key={ex.id} type="button" className="chip" disabled={!weights || loading} onClick={() => loadExample(ex)}>{ex.name}</button>
                  ))}
                </div>
                <p className="sources">
                  <Database size={15} strokeWidth={1.75} aria-hidden />
                  Veri: UN Comtrade 2015–2024 ithalat istatistikleri, Dünya Bankası göstergeleri ve TCMB kuru.
                </p>
              </div>
            </section>
            <InputPanel meta={meta} form={form} setForm={setForm} query={query} setQuery={setQuery}
              onAnalyze={() => run()} loading={loading} error={error} step={step} setStep={setStep} />
          </main>
        ) : (
          <div className="results">
            <main className={loading ? "r-main bento busy" : "r-main bento"} id="main" tabIndex={-1}>
              <div className="r-bar span-12">
                <button type="button" className="btn btn-ghost btn-md" onClick={() => { setStep(0); setScreen("form"); }}>
                  <ArrowLeft size={16} strokeWidth={2} aria-hidden /> Bilgileri değiştir
                </button>
                {product && (
                  <span className="r-summary">
                    {product.name_tr} · {request.price_usd} USD satış · {request.unit_cost_try} TL maliyet
                  </span>
                )}
              </div>

              {first ? (
                <section className="verdict card card-dark span-7" aria-live="polite">
                  <div className="v-route" aria-hidden>
                    <span>İstanbul</span><Plane size={18} strokeWidth={1.75} /><span>{first.country}</span>
                  </div>
                  <h2>{first.country} pazarında <em>{first.marketplace}</em> üzerinden satmanızı öneriyoruz</h2>
                  <div className="v-kpis">
                    <div><small>Adet başına kâr</small><b><CountUp key={first.id} to={Number(first.monte_carlo.mean.toFixed(2))} decimals={2} prefix="$" decimalSeparator="," duration={1.4} trigger="load" /></b></div>
                    <div><small>Zarar riski</small><b>{fmtPct(first.monte_carlo.loss_prob, 1)}</b></div>
                    {result.sensitivity && <div><small>Önerinin sağlamlığı</small><b>{fmtPct(result.sensitivity.stability)}</b></div>}
                  </div>
                  <p>
                    {first.reasons.strengths.length > 0 && <>Öne çıkan yanları: {first.reasons.strengths.join(", ")}. </>}
                    {total} rota karşılaştırıldı, {result.eliminated.length} tanesi elendi.
                  </p>
                  <div className="v-foot">
                    <button type="button" className="btn btn-on-dark" onClick={() => window.print()}>
                      <Printer size={16} strokeWidth={1.75} aria-hidden /> Raporu indir (PDF)
                    </button>
                  </div>
                </section>
              ) : (
                <section className="verdict bad card span-12" aria-live="polite">
                  <h2>Bu bilgilerle kârlı bir rota bulunamadı</h2>
                  <p>Tüm rotalar elendi; nedenleri aşağıdaki "Elenen rotalar" bölümünde. Genellikle satış fiyatını artırmak ya da maliyeti düşürmek sonucu değiştirir.</p>
                </section>
              )}

              {top.length > 0 && (
                <section className="card span-5">
                  <div className="card-head"><h3>Rota puanları</h3><span className="card-note">İlk 8 rota</span></div>
                  <ScoreBars rows={top} selected={selected} onSelect={pick} />
                </section>
              )}

              {top.length > 0 && (
                <div className="top3 span-12">
                  {top.slice(0, 3).map((r, i) => (
                    <motion.button key={r.id} layout type="button" className="pick card" aria-pressed={selected === r.id} onClick={() => pick(r.id)}
                      initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -4 }}
                      transition={{ delay: i * 0.08, type: "spring", visualDuration: 0.4, bounce: 0.2 }}>
                      <span className="pick-head">
                        <span className="pick-rank">{i + 1}</span>
                        <span className="pick-name"><b>{r.country}</b><span>{r.marketplace}</span></span>
                      </span>
                      <span className="pick-stats">
                        <span><small>Adet başına kâr</small><b className={r.monte_carlo.mean < 0 ? "neg" : ""}>{fmtUSD(r.monte_carlo.mean)}</b></span>
                        <span><small>Zarar riski</small><span className={`risk ${r.monte_carlo.loss_prob > 0.2 ? "hi" : r.monte_carlo.loss_prob > 0.05 ? "mid" : "lo"}`}>{fmtPct(r.monte_carlo.loss_prob, 1)}</span></span>
                      </span>
                      <span className="pick-score"><small>Uygunluk {r.score.toFixed(2).replace(".", ",")}</small><span className="bar" aria-hidden><motion.i initial={{ width: 0 }} animate={{ width: `${r.score * 100}%` }} transition={{ delay: 0.2 + i * 0.08, duration: 0.8, ease: [0.16, 1, 0.3, 1] }} /></span></span>
                    </motion.button>
                  ))}
                </div>
              )}

              {base && (
                <section className="card span-12">
                  <div className="card-head"><h3>Ne olursa?</h3><span className="card-note">Fiyat, maliyet ya da kur değişirse öneri nasıl etkilenir?</span></div>
                  <WhatIf form={form} setForm={setForm} base={base} first={first} row={row} eliminated={result.eliminated} loading={loading} />
                </section>
              )}

              {row && (
                <section className="card span-5">
                  <div className="card-head"><h3>Seçili rotanın profili</h3><span className="card-note">{row.country} · {row.marketplace}</span></div>
                  <CriteriaRadar row={row} criteria={meta.criteria} />
                </section>
              )}

              <section className={`card ${row ? "span-7" : "span-12"}`}>
                <div className="card-head"><h3>Sizin için ne daha önemli?</h3></div>
                <p className="sec-help">Bir öncelik seçin; sıralama anında yeniden hesaplanır.</p>
                {weights && <Weights criteria={meta.criteria} weights={weights} setWeights={setWeights} />}
              </section>

              {top.length > 0 && (
                <section className="card span-12">
                  <div className="card-head">
                    <h3>Tüm seçenekler ({top.length})</h3>
                    <div className="segmented" role="tablist" aria-label="Görünüm">
                      <button type="button" role="tab" aria-selected={view === "table"} onClick={() => setView("table")}><Table2 size={15} strokeWidth={1.75} aria-hidden /> Liste</button>
                      <button type="button" role="tab" aria-selected={view === "map"} onClick={() => setView("map")}><MapIcon size={15} strokeWidth={1.75} aria-hidden /> Harita</button>
                    </div>
                  </div>
                  {view === "table"
                    ? <Ranking rows={top} selected={selected} onSelect={pick} />
                    : <RouteMap countries={meta.countries} ranking={top} eliminated={result.eliminated} selected={selected} onSelect={pick} />}
                </section>
              )}

              {top.length > 1 && (
                <section className="card span-12">
                  <div className="card-head"><h3>Rota karşılaştırma</h3><span className="card-note">İki rotayı seçin, her kriterde hangisinin önde olduğunu görün</span></div>
                  <Compare rows={top} criteria={meta.criteria} />
                </section>
              )}

              <section className="card span-12">
                <div className="card-head"><h3>Kayıtlı senaryolar</h3><span className="card-note">Farklı denemeleri kaydedip yan yana karşılaştırın</span></div>
                <Scenarios form={form} weights={weights} criteria={meta.criteria} query={query} request={request} result={result} product={product} onLoad={loadScenario} />
              </section>

              <section className="card span-12">
                <div className="card-head"><h3>Daha fazla analiz</h3></div>
                <div className="tabs" role="tablist" aria-label="Ek analizler">
                  {[
                    ["eliminated", `Elenen rotalar (${result.eliminated.length})`],
                    ["sensitivity", "Öneri ne kadar sağlam?"],
                    ["models", "Yöntem ve veri"],
                  ].map(([k, name]) => (
                    <button key={k} type="button" role="tab" className="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{name}</button>
                  ))}
                </div>
                {tab === "eliminated" && <Eliminated rows={result.eliminated} />}
                {tab === "sensitivity" && (result.sensitivity
                  ? <Sensitivity sens={result.sensitivity} criteria={meta.criteria} label={label} />
                  : <p className="prose">Sıralanan rota olmadığı için bu analiz yapılamadı.</p>)}
                {tab === "models" && <Models meta={meta} />}
              </section>
            </main>

            <aside className="r-detail card" id="detail" aria-label="Seçili rotanın ayrıntısı">
              <Detail row={row} hs={request?.hs} criteria={meta.criteria} />
            </aside>
          </div>
        )}
      </div>

      {result && product && <Report meta={meta} request={request} result={result} product={product} />}
    </>
  );
}