from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import Optional

app = FastAPI(title="MarketSphere Pricing & Discovery", version="1.0.0", description="Deterministic demo pricing and explainable recommendations.")

class PriceRequest(BaseModel):
    unit_price: float = Field(gt=0)
    quantity: int = Field(default=1, ge=1, le=1000)
    discount_percent: float = Field(default=0, ge=0, le=90)
    commission_percent: float = Field(default=10, ge=0, le=50)

class ProductSignal(BaseModel):
    id: str
    category: str
    price: float = Field(gt=0)

class RecommendationRequest(BaseModel):
    viewed_categories: list[str] = []
    purchased_product_ids: list[str] = []
    catalog: list[ProductSignal]

@app.get("/health")
def health():
    return {"status": "ok", "service": "marketsphere-analytics"}

@app.post("/pricing/quote")
def pricing_quote(payload: PriceRequest):
    gross = round(payload.unit_price * payload.quantity, 2)
    discount = round(gross * payload.discount_percent / 100, 2)
    net = round(gross - discount, 2)
    commission = round(net * payload.commission_percent / 100, 2)
    return {"gross": gross, "discount": discount, "net": net, "commission": commission, "seller_payout": round(net - commission, 2), "currency": "INR"}

@app.post("/recommendations")
def recommendations(payload: RecommendationRequest):
    catalog = [p for p in payload.catalog if p.id not in set(payload.purchased_product_ids)]
    if payload.viewed_categories:
        viewed = set(payload.viewed_categories)
        matched = [p for p in catalog if p.category in viewed]
        if matched:
            return {"items": [p.model_dump() for p in sorted(matched, key=lambda x: x.price)[:5]], "strategy": "viewed-category-match", "explanation": "Products are ranked from categories present in the supplied browsing history."}
    fallback = sorted(catalog, key=lambda x: x.price)[:5]
    return {"items": [p.model_dump() for p in fallback], "strategy": "popular-catalog-fallback", "explanation": "No usable browsing history was supplied; showing a deterministic affordable-catalog fallback."}
