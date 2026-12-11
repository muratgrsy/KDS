const usd = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
const usdCompact = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 });
const num = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 });

export const fmtUSD = (v) => (v == null || Number.isNaN(v) ? "—" : usd.format(v));
export const fmtCompact = (v) => (v == null || Number.isNaN(v) ? "—" : usdCompact.format(v));
export const fmtNum = (v) => (v == null || Number.isNaN(v) ? "—" : num.format(v));
export const fmtPct = (v, digits = 0) =>
  v == null || Number.isNaN(v) ? "—" : `%${(v * 100).toLocaleString("tr-TR", { maximumFractionDigits: digits })}`;
export const fmtSigned = (v) => (v == null ? "—" : `${v > 0 ? "+" : ""}${fmtPct(v, 1)}`);
