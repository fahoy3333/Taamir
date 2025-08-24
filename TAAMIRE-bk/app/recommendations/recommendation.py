# app/recommendations/recommendation.py
# Parses flexible user input (free text or JSON), then calls rank_providers().

from typing import Any, Dict, Optional
import re
from .ai import rank_providers, tier_from_budget

DEFAULT_CATEGORY = "plumbing"

_CITY_CANON = {
    "casablanca": "Casablanca", "casa": "Casablanca",
    "rabat": "Rabat", "marrakech": "Marrakech", "marrakesh": "Marrakech",
    "tanger": "Tanger", "tangier": "Tanger",
    "fes": "Fès", "fès": "Fès", "agadir": "Agadir",
    "kenitra": "Kénitra", "kénitra": "Kénitra",
    "tetouan": "Tétouan", "tétouan": "Tétouan",
    "meknes": "Meknès", "meknès": "Meknès",
    "oujda": "Oujda", "safi": "Safi", "salé": "Salé", "sale": "Salé",
}

def _parse_budget(raw: Any) -> Optional[int]:
    if raw is None:
        return None
    if isinstance(raw, (int, float)):
        return int(raw)
    s = str(raw).lower()
    s = re.sub(r'(\d+(?:[\.,]\d+)?)\s*k\b',
               lambda m: str(int(float(m.group(1).replace(",", ".")) * 1000)), s)
    m = re.search(r'(\d[\d\s\.,]*)', s)
    if not m:
        return None
    num = m.group(1).replace(" ", "").replace(",", "")
    try:
        return int(float(num))
    except Exception:
        return None

def _guess_city(payload: Dict[str, Any]) -> str:
    for key in ("city", "ville", "location"):
        v = payload.get(key)
        if v:
            vv = str(v).strip().lower()
            return _CITY_CANON.get(vv, v if isinstance(v, str) else "Casablanca")
    joined = " ".join([str(v) for v in payload.values() if isinstance(v, (str, int, float))]).lower()
    for k, canon in _CITY_CANON.items():
        if k in joined:
            return canon
    return "Casablanca"

def _normalize_project_type(s: Optional[str]) -> str:
    if not s: return "renovation"
    s = str(s).strip().lower()
    if "reno" in s or "rénov" in s: return "renovation"
    if "appart" in s or "apartment" in s or "flat" in s: return "apartment"
    if "villa" in s: return "villa"
    return s

def _infer_category(payload: Dict[str, Any]) -> str:
    for key in ("provider_category", "category", "service", "metier", "métier"):
        v = payload.get(key)
        if v: return str(v).strip().lower()
    text = " ".join([str(v) for v in payload.values() if isinstance(v, str)]).lower()
    if any(w in text for w in ["plomb", "plumb", "robinet", "ppr", "valve", "heater"]): return "plumbing"
    if any(w in text for w in ["elec", "élec", "electric", "prise", "câble", "cable"]):  return "electricity"
    if any(w in text for w in ["peinture", "paint"]):                                     return "painting"
    if any(w in text for w in ["cement", "ciment", "rebar", "tiles"]):                    return "construction materials"
    return DEFAULT_CATEGORY

def build_query(payload: Any) -> Dict[str, Any]:
    if isinstance(payload, str):
        payload = {"description": payload}
    if not isinstance(payload, dict):
        raise ValueError("payload must be dict or string")

    budget = _parse_budget(payload.get("budget") or payload.get("amount") or payload.get("price") or payload.get("description"))
    city = _guess_city(payload)
    project_type = _normalize_project_type(payload.get("project_type") or payload.get("type"))
    description = str(payload.get("description") or payload.get("desc") or "")

    needed_products = payload.get("needed_products") or payload.get("products") or []
    needed_services = payload.get("needed_services") or payload.get("services") or []
    if isinstance(needed_products, str):
        needed_products = [p.strip().lower() for p in re.split(r"[;,]", needed_products) if p.strip()]
    if isinstance(needed_services, str):
        needed_services = [s.strip().lower() for s in re.split(r"[;,]", needed_services) if s.strip()]

    text = f"{description} {payload.get('category','')}".lower()
    if not needed_services and any(w in text for w in ["plomb", "robinet", "ppr", "valve", "heater"]):
        needed_services = ["plumbing"]
    if not needed_services and any(w in text for w in ["elec", "élec", "electric", "prise", "câble", "cable"]):
        needed_services = ["electricity"]
    if not needed_services and any(w in text for w in ["peinture", "paint"]):
        needed_services = ["painting"]
    if not needed_products and any(w in text for w in ["ciment", "cement", "steel", "rebar", "tiles", "ppr"]):
        needed_products = ["construction materials"]

    category = _infer_category(payload)

    return {
        "city": city,
        "budget": budget or 3000,
        "project_type": project_type,
        "description": description,
        "category": category,
        "needed_products": [p.lower() for p in needed_products],
        "needed_services": [s.lower() for s in needed_services],
    }

def recommend(user_input: Any, providers: list[Dict], topk: int = 5) -> Dict[str, Any]:
    """
    Returns a unified list: suitable_providers (no 'best supplier' / 'best tachrone').
    """
    q = build_query(user_input)

    ranked = rank_providers(
        q["city"], q["budget"], q["project_type"], providers,
        products=q["needed_products"], services=q["needed_services"]
    )[:topk]

    return {
        "inputs": q,
        "results": {
            "budget_tier": tier_from_budget(q["budget"]),
            "suitable_providers": ranked,
        },
    }
