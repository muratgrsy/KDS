import { useEffect, useState } from "react";
import { Search, Loader2, Check, ArrowLeft, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { api } from "../api.js";

const LANGS = [
  ["tr", "Türkçe"],
  ["en", "İngilizce"],
  ["de", "Almanca"],
  ["fr", "Fransızca"],
  ["ar", "Arapça"],
];

// Her alan bir soru cümlesi + neden sorulduğunu anlatan yardım metni.
const PRICE_FIELDS = {
  price_usd: {
    label: "Bir adedini yurt dışında kaça satmayı düşünüyorsunuz?",
    help: "Müşterinin ödeyeceği, KDV dahil satış fiyatı.",
    unit: "USD", min: 0.01, ex: "35",
  },
  unit_cost_try: {
    label: "Bir adedini üretmek size kaça mal oluyor?",
    help: "Malzeme, işçilik ve paketleme dahil birim maliyetiniz.",
    unit: "TL", min: 0, ex: "250",
  },
  weight_kg: {
    label: "Paketlenmiş bir adet kaç kilo geliyor?",
    help: "Kargo ücreti ağırlığa göre hesaplanır.",
    unit: "kg", min: 0.01, ex: "0,8",
  },
};
const BUSINESS_FIELDS = {
  monthly_capacity: {
    label: "Ayda en fazla kaç adet üretebilirsiniz?",
    help: "Pazaryeri aylık ücretleri bu adede bölünerek birim maliyete eklenir.",
    unit: "adet", min: 1, ex: "200",
  },
  monthly_budget_usd: {
    label: "Pazaryeri üyeliklerine ayda ne kadar ayırabilirsiniz?",
    help: "Aylık ücreti bu bütçenin %30'unu aşan pazaryerleri elenir.",
    unit: "USD", min: 0, ex: "500",
  },
};
const ALL_FIELDS = { ...PRICE_FIELDS, ...BUSINESS_FIELDS };
const fieldsOk = (form, fields) =>
  Object.entries(fields).every(([k, f]) => form[k] !== "" && Number(form[k]) >= f.min);

export const isValid = (form) => fieldsOk(form, ALL_FIELDS);

// TCMB tarihi AA/GG/YYYY gelir; Türkçe GG.AA.YYYY gösterilir.
const trDate = (d) => (d && d.includes("/") ? d.split("/").map((x, i, a) => a[[1, 0, 2][i]]).join(".") : d ?? "");

function NumberField({ id, field, value, onChange }) {
  // Boş alan henüz hata sayılmaz; yalnızca yanlış girilen değer kırmızı görünür.
  const bad = value !== "" && Number(value) < field.min;
  return (
    <div className="field">
      <label htmlFor={id}>{field.label}</label>
      <div className="unit-input" data-invalid={bad}>
        <input id={id} type="number" inputMode="decimal" min={field.min} step="any" value={value} placeholder={`Örn. ${field.ex}`}
          onChange={onChange} aria-invalid={bad} aria-describedby={`${id}-help`} />
        <span aria-hidden>{field.unit}</span>
      </div>
      <small id={`${id}-help`}>{bad ? `Lütfen ${field.min > 0 ? "sıfırdan büyük" : "geçerli"} bir sayı girin.` : field.help}</small>
    </div>
  );
}

const STEPS = ["Ne satmak istiyorsunuz?", "Fiyat ve maliyetiniz", "İşletmeniz"];

const STAGES = ["Ticaret verisi okunuyor", "Uygun olmayan rotalar eleniyor", "10 kritere göre puanlanıyor", "5.000 risk senaryosu hesaplanıyor"];

// Analiz sürerken aşamaları sırayla işaretleyen bekleme ekranı.
function Analyzing() {
  const [done, setDone] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setDone((d) => Math.min(d + 1, STAGES.length)), 380);
    return () => clearInterval(t);
  }, []);
  return (
    <ol className="analyzing" aria-live="polite">
      {STAGES.map((s, i) => (
        <li key={s} data-state={i < done ? "done" : i === done ? "now" : "todo"}>
          <span className="a-dot" aria-hidden>{i < done ? <Check size={13} strokeWidth={3} /> : i === done ? <Loader2 size={14} className="spin" /> : null}</span>
          {s}
        </li>
      ))}
    </ol>
  );
}

export default function InputPanel({ meta, form, setForm, query, setQuery, onAnalyze, loading, error, step, setStep }) {
  const [matches, setMatches] = useState([]);

  useEffect(() => {
    if (query.trim().length < 2) return setMatches([]);
    const t = setTimeout(() => {
      api.match(query).then((m) => {
        setMatches(m);
        setForm((f) => (m.some((x) => x.hs === f.hs) ? f : { ...f, hs: m[0]?.hs }));
      }).catch(() => setMatches([]));
    }, 250);
    return () => clearTimeout(t);
  }, [query, setForm]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const toggleLang = (l) =>
    setForm((f) => ({
      ...f,
      languages: f.languages.includes(l) ? f.languages.filter((x) => x !== l) : [...f.languages, l],
    }));

  const stepOk = [Boolean(form.hs), fieldsOk(form, PRICE_FIELDS) && Number(form.usd_try) > 0, fieldsOk(form, BUSINESS_FIELDS)][step];
  const last = step === STEPS.length - 1;

  return (
    <form className="wizard" aria-labelledby="wz-title" onSubmit={(e) => { e.preventDefault(); if (!stepOk) return; last ? onAnalyze() : setStep(step + 1); }}>
      <div className="wz-progress" aria-hidden>
        {STEPS.map((s, i) => <i key={s} data-on={i <= step} />)}
      </div>
      <p className="wz-count">Adım {step + 1} / {STEPS.length}</p>
      <h2 id="wz-title">{loading ? "Pazarlarınızı karşılaştırıyoruz" : STEPS[step]}</h2>

      <motion.div key={loading ? "busy" : step} initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}>
      {loading ? <Analyzing /> : <>
      {step === 0 && (
        <div className="wz-body">
          <div className="field">
            <label htmlFor="q">Satmak istediğiniz ürünü birkaç kelimeyle yazın</label>
            <div className="unit-input search">
              <Search size={18} strokeWidth={1.75} aria-hidden />
              <input id="q" value={query} placeholder="Örn. el yapımı seramik kupa" autoComplete="off" onChange={(e) => setQuery(e.target.value)} aria-describedby="q-help" />
            </div>
            <small id="q-help">Yazdığınız ürün, gümrükte kullanılan ürün kategorisine (HS kodu) çevrilir.</small>
          </div>
          {matches.length > 0 && (
            <div className="field">
              <span className="label">Ürününüze en yakın kategoriyi seçin</span>
              <div className="matches" role="radiogroup" aria-label="Ürün kategorileri">
                {matches.slice(0, 3).map((m) => (
                  <button key={m.hs} type="button" role="radio" className="match" aria-checked={form.hs === m.hs}
                    onClick={() => setForm((f) => ({ ...f, hs: m.hs }))}>
                    <span className="radio" aria-hidden>{form.hs === m.hs && <Check size={12} strokeWidth={3} />}</span>
                    <span>{m.name}<small>HS {m.hs}</small></span>
                    <span className="sim">uyum %{Math.round(m.score * 100)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          <label className="check">
            <input type="checkbox" checked={form.handmade} onChange={(e) => setForm((f) => ({ ...f, handmade: e.target.checked }))} />
            <span>Ürünüm el yapımı <small>Etsy gibi yalnızca el yapımı ürün kabul eden pazaryerleri de değerlendirilir.</small></span>
          </label>
        </div>
      )}

      {step === 1 && (
        <div className="wz-body">
          {Object.entries(PRICE_FIELDS).map(([k, f]) => (
            <NumberField key={k} id={`f-${k}`} field={f} value={form[k]} onChange={set(k)} />
          ))}
          <div className="field">
            <label htmlFor="f-usd_try">Hesapta kullanılacak dolar kuru</label>
            <div className="unit-input">
              <input id="f-usd_try" type="number" step="any" min="0.01" value={form.usd_try} onChange={set("usd_try")} aria-describedby="f-usd_try-help" />
              <span aria-hidden>TL</span>
            </div>
            <small id="f-usd_try-help">TCMB'den {trDate(meta?.usd_try_date)} tarihinde otomatik alındı. Değiştirmeniz gerekmez.</small>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="wz-body">
          {Object.entries(BUSINESS_FIELDS).map(([k, f]) => (
            <NumberField key={k} id={`f-${k}`} field={f} value={form[k]} onChange={set(k)} />
          ))}
          <div className="field">
            <span className="label" id="lang-label">Müşterilerinize hangi dillerde cevap verebilirsiniz?</span>
            <div className="chips" role="group" aria-labelledby="lang-label">
              {LANGS.map(([code, name]) => (
                <button key={code} type="button" className="chip" aria-pressed={form.languages.includes(code)} onClick={() => toggleLang(code)}>
                  {form.languages.includes(code) && <Check size={13} strokeWidth={2.25} aria-hidden />}{name}
                </button>
              ))}
            </div>
            <small>Bu dilleri bilmediğiniz ve Türkçe desteği olmayan pazarlar için uyarı verilir.</small>
          </div>
        </div>
      )}
      </>}
      </motion.div>

      <div className="wz-nav">
        {step > 0 && (
          <button type="button" className="btn btn-ghost btn-md" onClick={() => setStep(step - 1)}>
            <ArrowLeft size={16} strokeWidth={2} aria-hidden /> Geri
          </button>
        )}
        <button type="submit" className="btn btn-primary btn-lg" disabled={loading || !stepOk}>
          {loading ? <Loader2 size={18} className="spin" aria-hidden /> : null}
          {loading ? "Pazarlar karşılaştırılıyor…" : last ? "En uygun pazarları bul" : "Devam et"}
          {!loading && !last && <ArrowRight size={18} strokeWidth={2} aria-hidden />}
        </button>
      </div>
      {!stepOk && !loading && <p className="hint">{step === 0 ? "Devam etmek için ürününüzü yazın." : "Devam etmek için tüm alanları doğru doldurun."}</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
}
