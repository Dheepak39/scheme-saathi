from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from . import agent, demo, engine
from .integrations import INTEGRATIONS, digilocker
from .privacy import DATA_INVENTORY
from .security import SecurityMiddleware

EVALS_DIR = Path(__file__).resolve().parent.parent / "evals"

app = FastAPI(title="Scheme Saathi API", version="0.2.0", docs_url=None, redoc_url=None, openapi_url=None)
app.add_middleware(SecurityMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Content-Type"],
)


class CheckRequest(BaseModel):
    profile: dict[str, Any] = Field(default_factory=dict, max_length=40)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    session_id: str | None = Field(default=None, max_length=64)


class DigiLockerRequest(BaseModel):
    documents: list[str] = Field(min_length=1, max_length=4)
    purpose: str = Field(default="Check eligibility for welfare schemes", max_length=200)


@app.get("/api/health")
def health() -> dict[str, Any]:
    return {"ok": True, "mode": agent.mode(), "model": agent.MODEL}


@app.get("/api/catalog")
def catalog() -> dict[str, Any]:
    return engine.load_catalog()


@app.post("/api/check")
def check(req: CheckRequest) -> dict[str, Any]:
    """Stateless: nothing from a Quick check is stored."""
    clean, warnings = engine.clean_profile(req.profile)
    return {"profile": clean, "warnings": warnings, "results": engine.check_all(clean)}


@app.post("/api/chat")
def chat(req: ChatRequest) -> dict[str, Any]:
    return agent.chat(req.message, req.session_id)


@app.delete("/api/session/{session_id}")
def delete_session(session_id: str) -> dict[str, Any]:
    return {"deleted": agent.delete_session(session_id)}


@app.get("/api/privacy")
def privacy() -> dict[str, Any]:
    return {**DATA_INVENTORY, "session_ttl_minutes": agent.SESSION_TTL_SECONDS // 60}


@app.get("/api/digilocker/documents")
def digilocker_documents() -> list[dict[str, Any]]:
    return digilocker.catalogue()


@app.post("/api/digilocker/fetch")
def digilocker_fetch(req: DigiLockerRequest) -> dict[str, Any]:
    try:
        return digilocker.fetch_facts(req.documents, req.purpose)
    except KeyError as exc:
        raise HTTPException(400, str(exc)) from exc


@app.get("/api/demo-prompts")
def demo_prompts() -> list[dict[str, str]]:
    return demo.prompts()


@app.get("/api/integrations")
def integrations() -> list[dict[str, Any]]:
    return INTEGRATIONS


@app.get("/api/evals")
def evals() -> dict[str, Any]:
    cases_path = EVALS_DIR / "cases.json"
    if not cases_path.exists():
        raise HTTPException(404, "No eval cases yet")
    cases = json.loads(cases_path.read_text(encoding="utf-8"))
    latest = EVALS_DIR / "results" / "latest.json"
    return {"cases": cases, "results": json.loads(latest.read_text(encoding="utf-8")) if latest.exists() else None}
