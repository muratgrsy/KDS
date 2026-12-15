"""REST API.  Çalıştırma:  uvicorn main:app --reload --port 8000"""
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from analysis import mcdm
from analysis.profit import DEFAULT_RISK
from engine import CRITERIA, Engine

app = FastAPI(title="E-İhracat KDS")
engine = Engine()


class AnalyzeRequest(BaseModel):
    hs: str
    handmade: bool = False
    price_usd: float = Field(gt=0, le=100_000)
    unit_cost_try: float = Field(ge=0)
    weight_kg: float = Field(gt=0, le=500)
    monthly_budget_usd: float = Field(ge=0)
    monthly_capacity: int = Field(ge=1)
    languages: list[str] = ["tr"]
    weights: dict[str, float] = {}
    usd_try: Optional[float] = Field(default=None, gt=0)
    risk: dict[str, float] = {}


class AHPRequest(BaseModel):
    matrix: list[list[float]]


@app.get("/api/meta")
def meta():
    return {
        "criteria": [{"key": k, "name": n, "benefit": b, "weight": w, "desc": d} for k, n, b, w, d in CRITERIA],
        "countries": engine.countries.fillna(0).to_dict("records"),
        "marketplaces": engine.marketplaces.to_dict("records"),
        "products": engine.products.to_dict("records"),
        "usd_try": engine.usd_try, "usd_try_date": engine.usd_try_date, "etl_time": engine.etl_time,
        "risk_defaults": DEFAULT_RISK,
        "models": {"gravity": engine.gravity.summary(), "clusters": engine.clusters},
    }


@app.get("/api/match")
def match(q: str):
    return engine.matcher.match(q)


@app.post("/api/analyze")
def analyze(req: AnalyzeRequest):
    if req.hs not in engine.products.index:
        raise HTTPException(404, "Bilinmeyen HS kodu")
    if not (req.usd_try or engine.usd_try):
        raise HTTPException(400, "USD/TRY kuru alınamadı; usd_try alanını girin")
    unknown = set(req.weights) - {c[0] for c in CRITERIA}
    if unknown or any(w < 0 for w in req.weights.values()):
        raise HTTPException(400, f"Geçersiz ağırlık: {unknown or 'negatif değer'}")
    return engine.analyze(req.model_dump())


@app.get("/api/country/{iso3}")
def country(iso3: str, hs: str):
    if iso3 not in engine.countries.index or hs not in engine.products.index:
        raise HTTPException(404, "Bilinmeyen ülke veya ürün")
    return {"demand": engine.demand(iso3, hs), "cluster": engine.clusters["labels"][iso3]}


@app.post("/api/ahp")
def ahp(req: AHPRequest):
    n = len(req.matrix)
    if n < 2 or any(len(r) != n for r in req.matrix) or any(v <= 0 for r in req.matrix for v in r):
        raise HTTPException(400, "Matris kare ve pozitif olmalı")
    return mcdm.ahp(req.matrix)


# Yayında derlenmiş arayüzü de bu sunucu verir (API rotalarından sonra bağlanmalı)
DIST = Path(__file__).parents[1] / "frontend" / "dist"
if DIST.exists():
    app.mount("/", StaticFiles(directory=DIST, html=True), name="web")
