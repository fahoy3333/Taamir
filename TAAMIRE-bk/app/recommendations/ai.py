# app/recommendations/ai.py
# One generic ranker: returns "suitable providers" scored by similarity + business rules.

from typing import List, Dict
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# ---------- helpers

def tier_from_budget(budget: int) -> str:
    """Map MAD budget to a coarse tier used by providers."""
    return "low" if budget < 2000 else "mid" if budget < 7000 else "high"

def provider_text(p: Dict) -> str:
    """Text profile for any provider (supplier / plumber / electrician / painter / construction company)."""
    products = ", ".join(p.get("products", []))
    services = ", ".join(p.get("services", []))
    kind = p.get("kind", p.get("category", "provider"))  # supplier | plumber | electrician | painter | construction_company
    city = p.get("city", "")
    tier = p.get("tier", "mid")
    return f"{p['name']} {kind} in {city} tier {tier}. products: {products}. services: {services}."

def query_text(city: str, budget: int, project_type: str,
               products: List[str] | None = None,
               services: List[str] | None = None) -> str:
    p = ", ".join(products or [])
    s = ", ".join(services or [])
    return (
        f"{project_type} project in {city} with {tier_from_budget(budget)} budget. "
        f"needs products: {p}. needs services: {s}."
    )

def _tfidf_sims(texts: List[str]):
    """Cosine similarity between each provider and the last text (the query)."""
    X = TfidfVectorizer().fit_transform(texts)
    sims = cosine_similarity(X[:-1], X[-1]).ravel()
    return sims  # [0..1]

# ---------- ranker

def rank_providers(city: str, budget: int, project_type: str, providers: List[Dict],
                   products: List[str] | None = None,
                   services: List[str] | None = None) -> List[Dict]:
    """
    Returns a list of providers sorted by suitability.
    Adds: suitability (float) and reasons: [same_city, budget_match, product_match, service_match, category_match]
    """
    q = query_text(city, budget, project_type, products, services)
    texts = [provider_text(p) for p in providers] + [q]
    sims = _tfidf_sims(texts)
    b_tier = tier_from_budget(budget)

    pset = set((products or []))
    sset = set((services or []))
    scored = []
    for p, sim in zip(providers, sims):
        reasons, bonus = [], 0.0
        if p.get("city", "").lower() == city.lower():
            bonus += 0.20; reasons.append("same_city")
        if p.get("tier") == b_tier:
            bonus += 0.20; reasons.append("budget_match")
        if pset and set(map(str.lower, p.get("products", []))) & set(map(str.lower, pset)):
            bonus += 0.15; reasons.append("product_match")
        if sset and set(map(str.lower, p.get("services", []))) & set(map(str.lower, sset)):
            bonus += 0.15; reasons.append("service_match")
        # Optional: prefer matching category/kind to one of requested services
        if sset and p.get("kind"):
            kinds = {p.get("kind", "").lower(), p.get("category", "").lower()}
            if kinds & set(map(str.lower, sset)):
                bonus += 0.10; reasons.append("category_match")

        suitability = 0.50 * float(sim) + bonus
        scored.append((suitability, {**p, "suitability": round(suitability, 3), "reasons": reasons}))

    scored.sort(key=lambda x: x[0], reverse=True)
    return [p for _, p in scored]
