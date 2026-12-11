import { Bar, BarChart, Cell, LabelList, PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export const SHORT = {
  market: "Pazar", growth: "Büyüme", rms: "Rekabet", potential: "Potansiyel", profit: "Kâr",
  loss_prob: "Düşük risk", lpi: "Lojistik", delivery_days: "Hızlı teslim", internet: "Dijital", mp_fit: "Pazaryeri",
};
const tick = { fontSize: 11, fill: "#625a75" };
const score = (v) => v.toFixed(2).replace(".", ",");

// En yüksek puanlı rotalar: seçili rota turkuaz, diğerleri koyu.
export function ScoreBars({ rows, selected, onSelect }) {
  const data = rows.slice(0, 8).map((r) => ({ id: r.id, code: r.iso3, name: r.country, mp: r.marketplace, score: r.score }));
  return (
    <div style={{ height: 230 }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 22, right: 4, left: -18, bottom: 0 }} barCategoryGap="22%">
          <XAxis dataKey="code"tick={tick} tickLine={false} axisLine={false} interval={0} />
          <YAxis tick={tick} tickLine={false} axisLine={false} domain={[0, 1]} tickFormatter={(v) => score(v).replace(",00", "")} />
          <Tooltip cursor={{ fill: "rgba(107,33,168,0.06)" }} formatter={(v) => [score(v), "Uygunluk"]}
            labelFormatter={(_, p) => (p?.[0] ? `${p[0].payload.name} · ${p[0].payload.mp}` : "")} />
          <Bar dataKey="score" radius={[8, 8, 8, 8]} onClick={(d) => onSelect(d.id)} style={{ cursor: "pointer" }} isAnimationActive animationDuration={900}>
            {data.map((d) => <Cell key={d.id} fill={d.id === selected ? "#0f8c7e" : "#2b2140"} />)}
            <LabelList dataKey="score" position="top" formatter={score} style={{ fontSize: 11, fill: "#43395a", fontWeight: 600 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// Seçili rotanın 10 kriterdeki profili (1 en iyi).
export function CriteriaRadar({ row, criteria }) {
  const data = criteria.map((c) => ({ k: SHORT[c.key] ?? c.name, v: row.normalized[c.key] }));
  return (
    <div style={{ height: 250 }}>
      <ResponsiveContainer>
        <RadarChart data={data} outerRadius="72%">
          <PolarGrid stroke="#d6d1e2" />
          <PolarAngleAxis dataKey="k" tick={{ fontSize: 11, fill: "#43395a" }} />
          <Radar dataKey="v" stroke="#0f8c7e" strokeWidth={2} fill="#0f8c7e" fillOpacity={0.28} dot={{ r: 3, fill: "#0f8c7e" }} isAnimationActive animationDuration={700} />
          <Tooltip formatter={(v) => [score(v), "Puan"]} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
