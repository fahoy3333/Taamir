# app/main.py

import os
import importlib
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

APP_NAME = "Taamire Backend"
APP_VERSION = os.getenv("APP_VERSION", "0.1.0")

app = FastAPI(title=APP_NAME, version=APP_VERSION)

# CORS (dev-friendly; tighten allow_origins in prod)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8081",
        "http://127.0.0.1:8081"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------- small helpers

def include_optional(module_path: str, attr: str = "router") -> bool:
    """
    Try to import module_path and include its `router`.
    Returns True if included, False if module/attr not found.
    """
    try:
        mod = importlib.import_module(module_path)
        router = getattr(mod, attr)
        app.include_router(router)
        return True
    except Exception:
        return False

# ---------- basic endpoints

@app.get("/")
def root():
    return {
        "status": "ok",
        "service": "taamire-bk",
        "version": APP_VERSION,
        "docs": "/docs",
        "health": "/healthz",
    }

@app.get("/healthz")
def healthz():
    return {"ok": True}

@app.get("/version")
def version():
    return {"version": APP_VERSION}

# ---------- include routers (safe if some modules don't exist)

# Core: recommendations (unified suitable_providers)
include_optional("app.recommendations.routes")

# Optional feature modules you may have in your tree — these are best-effort.
include_optional("app.matching.routes")
include_optional("app.auth.routes")
include_optional("app.categories.routes")
include_optional("app.companies.routes")
include_optional("app.construction.routes")
include_optional("app.dashboard.routes")
include_optional("app.developers.routes")
include_optional("app.onboarding.routes")
include_optional("app.orders.routes")
include_optional("app.payments.routes")
include_optional("app.products.routes")
include_optional("app.projects.routes")
include_optional("app.service_providers.routes")
include_optional("app.suppliers.routes")
include_optional("app.technicians.routes")
include_optional("app.users.routes")
include_optional("app.info.routes")
include_optional("app.support.routes")
