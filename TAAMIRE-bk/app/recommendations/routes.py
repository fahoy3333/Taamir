# app/recommendations/routes.py
# Accepts: JSON object OR JSON string OR plain text
from typing import Any, Dict, List
import json

from fastapi import APIRouter, Request
from .recommendation import recommend

router = APIRouter(prefix="/recommendations", tags=["recommendations"])

# ---- unified demo providers (suppliers + services + construction companies)
_DEMO_PROVIDERS: List[Dict[str, Any]] = [
    # suppliers (materials)
    {"id":"s1","name":"CasaPlumb","kind":"supplier","category":"plumbing","city":"Casablanca","tier":"low",
     "products":["ppr pipes","angle valve","faucet"], "services":["plumbing install"]},
    {"id":"s2","name":"ProWater","kind":"supplier","category":"plumbing","city":"Casablanca","tier":"mid",
     "products":["water heater","mixers","valves"], "services":["maintenance","plumbing repair"]},
    {"id":"s3","name":"ElAimran","kind":"supplier","category":"plumbing","city":"Casablanca","tier":"high",
     "products":["designer faucets","ppr fittings"], "services":["premium install"]},
    {"id":"m1","name":"CasaBuild Materials","kind":"supplier","category":"construction materials","city":"Casablanca","tier":"mid",
     "products":["cement","rebar","tiles"], "services":[]},

    # service providers
    {"id":"p1","name":"QuickFix Plumber","kind":"plumber","category":"plumbing","city":"Casablanca","tier":"mid",
     "products":[],"services":["plumbing","installation","repair"]},
    {"id":"e1","name":"VoltPro Electric","kind":"electrician","category":"electricity","city":"Rabat","tier":"mid",
     "products":["cable","breaker"],"services":["electricity","installation"]},
    {"id":"pa1","name":"CasaPaint","kind":"painter","category":"painting","city":"Casablanca","tier":"low",
     "products":["paint","primer"],"services":["painting"]},

    # construction company
    {"id":"c1","name":"Tachrone Pro Casa","kind":"construction_company","category":"construction","city":"Casablanca","tier":"mid",
     "products":[],"services":["construction","plumbing","electricity","painting"], "min_project":"renovation"},
]

@router.post("/suggest")
async def suggest(request: Request) -> Dict[str, Any]:
    """
    Accept JSON dict (structured), JSON string (e.g. "reno ..."), or plain text.
    Returns: { budget_tier, suitable_providers: [...] }
    """
    raw_bytes = await request.body()
    body_text = raw_bytes.decode("utf-8", errors="ignore").strip()

    # Try to parse as JSON (object or string). If that fails, treat as plain text.
    user_input: Any
    try:
        parsed = json.loads(body_text)
        user_input = parsed  # dict OR string, both OK
    except Exception:
        # plain text fallback; also handle quoted-JSON edge cases
        if body_text.startswith('"') and body_text.endswith('"'):
            try:
                user_input = json.loads(body_text)  # unescape quoted string
            except Exception:
                user_input = body_text.strip('"')
        else:
            user_input = body_text

    out = recommend(user_input, _DEMO_PROVIDERS, topk=5)
    return out["results"]
