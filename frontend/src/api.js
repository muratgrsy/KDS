async function request(path, options) {
  const res = await fetch(`/api${path}`, options);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.detail ? JSON.stringify(body.detail) : `Sunucu hatası (${res.status})`);
  return body;
}

export const api = {
  meta: () => request("/meta"),
  match: (q) => request(`/match?q=${encodeURIComponent(q)}`),
  country: (iso3, hs) => request(`/country/${iso3}?hs=${hs}`),
  ahp: (matrix) =>
    request("/ahp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ matrix }) }),
  analyze: (payload) =>
    request("/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
};
