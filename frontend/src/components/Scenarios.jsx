import { useEffect, useState } from "react";
import { Bookmark, FolderOpen, Trash2 } from "lucide-react";
import { fmtNum, fmtPct, fmtUSD } from "../format.js";
import { presetName } from "./Weights.jsx";

// Senaryolar tarayıcıda saklanır (localStorage); sunucuya gönderilmez.
const KEY = "kds-senaryolar";
const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? []; } catch { return []; }
};

export default function Scenarios({ form, weights, criteria, query, request, result, product, onLoad }) {
  const [list, setList] = useState(read);
  const [name, setName] = useState("");
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* özel pencere / dolu depo */ }
  }, [list]);

  const first = result.ranking[0];
  const fallbackName = `${product?.name_tr ?? "Ürün"} · ${request.price_usd} $`;
  const save = (e) => {
    e.preventDefault();
    const s = {
      id: Date.now(), name: name.trim() || fallbackName, savedAt: new Date().toLocaleString("tr-TR"),
      query, form, weights,
      summary: {
        product: product?.name_tr, priority: presetName(weights, criteria), price: request.price_usd, cost: request.unit_cost_try, fx: result.usd_try,
        top: first ? `${first.country} · ${first.marketplace}` : null, profit: first?.monte_carlo.mean ?? null,
        loss: first?.monte_carlo.loss_prob ?? null, elim: result.eliminated.length,
        total: result.ranking.length + result.eliminated.length,
      },
    };
    setList((l) => [s, ...l].slice(0, 20));
    setName("");
  };
  const best = Math.max(...list.map((s) => s.summary.profit ?? -Infinity));

  return (
    <div className="scenarios">
      <form className="sc-save" onSubmit={save}>
        <label htmlFor="sc-name" className="sr-only">Senaryo adı</label>
        <input id="sc-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={`Ad verin (boş bırakılırsa: ${fallbackName})`} maxLength={60} />
        <button type="submit" className="btn btn-primary btn-md"><Bookmark size={16} strokeWidth={1.75} aria-hidden /> Bu senaryoyu kaydet</button>
      </form>

      {list.length === 0 ? (
        <p className="sec-help">Henüz kayıtlı senaryo yok. Farklı fiyat, maliyet ya da önceliklerle deneyip her birini kaydedin; burada yan yana karşılaştırın.</p>
      ) : (
        <div className="table-wrap">
          <table className="sc-table">
            <caption className="sr-only">Kayıtlı senaryolar</caption>
            <thead>
              <tr>
                <th scope="col">Senaryo</th><th scope="col" className="num">Fiyat</th>
                <th scope="col" className="num">Maliyet</th><th scope="col" className="num">Kur</th><th scope="col">Öncelik</th><th scope="col">Önerilen rota</th>
                <th scope="col" className="num">Adet kârı</th><th scope="col" className="num">Zarar riski</th><th scope="col" className="num">Elenen</th>
                <th scope="col"><span className="sr-only">İşlemler</span></th>
              </tr>
            </thead>
            <tbody>
              {list.map((s) => {
                const m = s.summary;
                return (
                  <tr key={s.id}>
                    <th scope="row">{s.name}<small>{m.product} · {s.savedAt}</small></th>
                    <td className="num">{fmtUSD(m.price)}</td>
                    <td className="num">{fmtNum(m.cost)} TL</td>
                    <td className="num">{fmtNum(m.fx)}</td>
                    <td>{m.priority ?? "—"}</td>
                    <td>{m.top ?? <span className="neg">Kârlı rota yok</span>}</td>
                    <td className="num" data-best={(m.profit != null && m.profit === best && list.length > 1) || undefined}>{fmtUSD(m.profit)}</td>
                    <td className="num">{fmtPct(m.loss, 1)}</td>
                    <td className="num">{m.elim} / {m.total}</td>
                    <td className="sc-actions">
                      <button type="button" className="btn btn-ghost" onClick={() => onLoad(s)} aria-label={`${s.name} senaryosunu yükle`}>
                        <FolderOpen size={15} strokeWidth={1.75} aria-hidden /> Yükle
                      </button>
                      <button type="button" className="btn btn-ghost sc-del" onClick={() => setList((l) => l.filter((x) => x.id !== s.id))} aria-label={`${s.name} senaryosunu sil`}>
                        <Trash2 size={15} strokeWidth={1.75} aria-hidden />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {list.length > 0 && <p className="sec-help">En yüksek adet kârlı senaryo vurgulanır. Senaryolar yalnızca bu tarayıcıda saklanır.</p>}
    </div>
  );
}
