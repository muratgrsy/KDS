import { useMemo } from "react";
import { geoEqualEarth, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import world from "world-atlas/countries-110m.json";

const W = 760;
const H = 300;
const ISTANBUL = [28.98, 41.01];
// Comtrade, Fransa ve ABD için ISO'dan farklı kod kullanır.
const COMTRADE_TO_ISO = { 251: 250, 842: 840 };
const isoId = (m49) => String(COMTRADE_TO_ISO[m49] ?? m49).padStart(3, "0");

// Fransa'nın geometrisi Fransız Guyanası'nı da içerir; analiz yalnızca Avrupa'daki Fransa için, o yüzden Avrupa dışı parçaları at.
const europeOnly = (f) => ({ ...f, geometry: { ...f.geometry, coordinates: f.geometry.coordinates.filter((poly) => poly[0][0][0] > -30) } });
const land = feature(world, world.objects.countries).features
  .filter((f) => f.id !== "010") // Antarktika hariç
  .map((f) => (f.id === "250" && f.geometry.type === "MultiPolygon" ? europeOnly(f) : f));

export default function RouteMap({ countries, ranking, eliminated, selected, onSelect }) {
  const { projection, path } = useMemo(() => {
    // Yalnızca hedef ülkelerin bulunduğu alana odaklan; Avrupa tüm dünya görünümünde çok küçük kalıyor.
    const frame = { type: "MultiPoint", coordinates: countries.flatMap((c) => [[c.lon - 12, c.lat + 8], [c.lon + 12, c.lat - 8]]) };
    const p = geoEqualEarth().rotate([-10, 0]).fitExtent([[8, 8], [W - 8, H - 8]], frame);
    return { projection: p, path: geoPath(p) };
  }, [countries]);

  const best = useMemo(() => {
    const m = {};
    for (const r of ranking) if (!m[r.iso3] || m[r.iso3].score < r.score) m[r.iso3] = r;
    return m;
  }, [ranking]);
  const elimOnly = new Set(eliminated.map((e) => e.iso3).filter((iso) => !best[iso]));
  const scores = Object.values(best).map((r) => r.score);
  const [lo, hi] = [Math.min(...scores), Math.max(...scores)];
  const byIso = Object.fromEntries(countries.map((c) => [isoId(c.m49), c]));
  const sel = ranking.find((r) => r.id === selected);
  const selCountry = sel && countries.find((c) => c.iso3 === sel.iso3);
  const route = selCountry && path({ type: "LineString", coordinates: [ISTANBUL, [selCountry.lon, selCountry.lat]] });
  const [ix, iy] = projection(ISTANBUL);

  return (
    <figure className="map">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Ülkelerin en iyi rota skoruna göre haritası">
        {land.map((f) => {
          const c = byIso[f.id];
          const r = c && best[c.iso3];
          const t = r ? (hi > lo ? (r.score - lo) / (hi - lo) : 1) : 0;
          const cls = r ? "land scored" : c && elimOnly.has(c.iso3) ? "land out" : "land";
          return (
            <path
              key={f.id ?? f.properties.name}
              d={path(f)}
              className={`${cls} ${sel && c?.iso3 === sel.iso3 ? "active" : ""}`}
              style={r ? { fillOpacity: 0.25 + 0.75 * t } : undefined}
              onClick={r ? () => onSelect(r.id) : undefined}
            >
              {c && <title>{c.name_tr}{r ? `: en iyi rota ${r.marketplace}, skor ${r.score.toFixed(3)}` : ": tüm rotalar elendi"}</title>}
            </path>
          );
        })}
        {route && <path d={route} className="route-line" />}
        <circle cx={ix} cy={iy} r="4" className="origin" />
        <text x={ix + 7} y={iy - 6} className="origin-label">İstanbul</text>
      </svg>
      <figcaption>
        <span className="key"><i className="k-scored" />Ülkenin en iyi rotasının skoru (koyu = yüksek)</span>
        <span className="key"><i className="k-out" />Tüm rotaları elendi</span>
        <span className="muted">Bir ülkeye tıklayınca en iyi rotası seçilir.</span>
      </figcaption>
    </figure>
  );
}
