// Demo için tek tıkla doldurulan örnek işletmeler (rakamlar temsili senaryodur).
export const EXAMPLES = [
  {
    id: "seramik",
    name: "Seramik atölyesi",
    query: "el yapımı seramik kupa", hs: "6912",
    form: { handmade: true, price_usd: 35, unit_cost_try: 250, weight_kg: 0.8, monthly_capacity: 200, monthly_budget_usd: 500, languages: ["tr", "en"] },
  },
  {
    id: "zeytinyagi",
    name: "Zeytinyağı üreticisi",
    query: "sızma zeytinyağı", hs: "1509",
    form: { handmade: false, price_usd: 40, unit_cost_try: 300, weight_kg: 1.1, monthly_capacity: 400, monthly_budget_usd: 600, languages: ["tr", "en", "ar"] },
  },
  {
    id: "canta",
    name: "Deri çanta üreticisi",
    query: "deri el çantası ve cüzdan", hs: "4202",
    form: { handmade: false, price_usd: 90, unit_cost_try: 1500, weight_kg: 0.9, monthly_capacity: 150, monthly_budget_usd: 800, languages: ["tr", "en", "de"] },
  },
  {
    id: "pestemal",
    name: "Peştemal ve havlu atölyesi",
    query: "pamuk peştemal havlu", hs: "6302",
    form: { handmade: true, price_usd: 28, unit_cost_try: 220, weight_kg: 0.5, monthly_capacity: 500, monthly_budget_usd: 400, languages: ["tr", "en"] },
  },
];
