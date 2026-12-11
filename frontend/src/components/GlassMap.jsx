import { useMemo } from "react";
import { geoEqualEarth, geoGraticule10, geoPath, geoTransform } from "d3-geo";
import { feature } from "topojson-client";
import world from "world-atlas/countries-110m.json";

// Sayfanın arkasında, geniş bir cam merceğin ardından bakılıyormuş gibi bükülen dünya haritası (dekoratif).
const W = 1600, H = 900, CX = W / 2, CY = H / 2, RAD = Math.hypot(CX, CY), K = 1.3;
const land = feature(world, world.objects.countries).features.filter((f) => f.id !== "010");
const ISTANBUL = [28.98, 41.01];

// Balık gözü: merkez büyür, kenarlara doğru sıkışır (r' = (k+1)r / (k·r/R + 1)).
const fisheye = geoTransform({
  point(x, y) {
    const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy);
    const s = r ? (K + 1) / ((K * r) / RAD + 1) : 1;
    this.stream.point(CX + dx * s, CY + dy * s);
  },
});

export default function GlassMap({ points = [] }) {
  const { paths, grid, arcs, origin } = useMemo(() => {
    const projection = geoEqualEarth().rotate([-22, 0]).scale(215).translate([CX, CY + 120]);
    const path = geoPath({ stream: (s) => projection.stream(fisheye.stream(s)) });
    return {
      paths: land.map((f) => path(f)),
      grid: path(geoGraticule10()),
      arcs: points.map((c) => path({ type: "LineString", coordinates: [ISTANBUL, [c.lon, c.lat]] })),
      origin: path.centroid({ type: "Point", coordinates: ISTANBUL }),
    };
  }, [points]);

  return (
    <div className="glass-map" aria-hidden>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="gm-glass" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.10" />
            <stop offset="70%" stopColor="#fff" stopOpacity="0" />
            <stop offset="100%" stopColor="#1b2440" stopOpacity="0.28" />
          </radialGradient>
          <linearGradient id="gm-shine" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.32" />
            <stop offset="35%" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={grid} className="gm-grid" />
        <g className="gm-land">{paths.map((d, i) => <path key={i} d={d} />)}</g>
        <g className="gm-arcs">{arcs.map((d, i) => <path key={i} d={d} />)}</g>
        <circle className="gm-origin" cx={origin[0]} cy={origin[1]} r={6} />
        <rect width={W} height={H} fill="url(#gm-glass)" />
        <ellipse cx={W * 0.28} cy={H * 0.16} rx={W * 0.36} ry={H * 0.2} fill="url(#gm-shine)" transform={`rotate(-12 ${W * 0.28} ${H * 0.16})`} />
      </svg>
    </div>
  );
}
