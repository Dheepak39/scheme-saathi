"""Deterministic eligibility engine.

The single most important design rule of Scheme Saathi: the language model never
decides eligibility. It collects facts and explains results; this module decides,
and every verdict is traceable to a criterion id and its official source.
"""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path
from typing import Any, Literal

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "schemes.json"

Status = Literal["met", "not_met", "unknown"]
Verdict = Literal["eligible", "not_eligible", "need_more_info"]

_OPS = {
    "eq": lambda a, b: a == b,
    "neq": lambda a, b: a != b,
    "lt": lambda a, b: a < b,
    "lte": lambda a, b: a <= b,
    "gt": lambda a, b: a > b,
    "gte": lambda a, b: a >= b,
    "in": lambda a, b: a in b,
    "not_in": lambda a, b: a not in b,
}


@lru_cache(maxsize=1)
def load_catalog() -> dict[str, Any]:
    with DATA_PATH.open(encoding="utf-8") as f:
        return json.load(f)


def fields() -> dict[str, Any]:
    return load_catalog()["fields"]


def schemes() -> list[dict[str, Any]]:
    return load_catalog()["schemes"]


def get_scheme(scheme_id: str) -> dict[str, Any] | None:
    return next((s for s in schemes() if s["id"] == scheme_id), None)


def clean_profile(profile: dict[str, Any]) -> tuple[dict[str, Any], list[str]]:
    """Drop unknown keys and None values; coerce types. Returns (profile, warnings)."""
    known = fields()
    out: dict[str, Any] = {}
    warnings: list[str] = []
    for key, value in (profile or {}).items():
        if value is None:
            continue
        spec = known.get(key)
        if spec is None:
            warnings.append(f"Ignored unknown field '{key}'")
            continue
        try:
            if spec["type"] == "bool":
                if isinstance(value, str):
                    value = value.strip().lower() in {"true", "yes", "1"}
                out[key] = bool(value)
            elif spec["type"] == "int":
                out[key] = int(float(value))
            elif spec["type"] == "number":
                out[key] = float(value)
            elif spec["type"] == "enum":
                value = str(value)
                if value not in spec["options"]:
                    warnings.append(f"'{value}' is not a valid option for '{key}'")
                    continue
                out[key] = value
            else:
                out[key] = value
        except (TypeError, ValueError):
            warnings.append(f"Could not read '{key}' = {value!r}")
    return out, warnings


def _eval_criterion(criterion: dict[str, Any], profile: dict[str, Any]) -> dict[str, Any]:
    if "any_of" in criterion:
        parts = [_eval_criterion(c, profile) for c in criterion["any_of"]]
        statuses = {p["status"] for p in parts}
        status: Status = "met" if "met" in statuses else ("not_met" if statuses == {"not_met"} else "unknown")
        return {
            "id": criterion["id"],
            "text": criterion["text"],
            "status": status,
            "any_of": parts,
            "missing_fields": sorted({f for p in parts for f in p.get("missing_fields", [])}) if status == "unknown" else [],
        }

    field = criterion["field"]
    result = {"id": criterion["id"], "text": criterion["text"], "field": field}
    if field not in profile:
        return {**result, "status": "unknown", "missing_fields": [field]}
    ok = _OPS[criterion["op"]](profile[field], criterion["value"])
    return {**result, "status": "met" if ok else "not_met", "missing_fields": []}


def check_scheme(scheme_id: str, profile: dict[str, Any]) -> dict[str, Any]:
    scheme = get_scheme(scheme_id)
    if scheme is None:
        raise KeyError(f"Unknown scheme '{scheme_id}'")
    profile, warnings = clean_profile(profile)
    results = [_eval_criterion(c, profile) for c in scheme["criteria"]]
    statuses = [r["status"] for r in results]
    verdict: Verdict
    if "not_met" in statuses:
        verdict = "not_eligible"
    elif "unknown" in statuses:
        verdict = "need_more_info"
    else:
        verdict = "eligible"
    missing = sorted({f for r in results for f in r.get("missing_fields", [])})
    return {
        "scheme_id": scheme["id"],
        "scheme_name": scheme["name"],
        "benefit": scheme["benefit"],
        "verdict": verdict,
        "criteria": results,
        "missing_fields": missing if verdict == "need_more_info" else [],
        "questions": [fields()[f]["ask"] for f in missing] if verdict == "need_more_info" else [],
        "source_url": scheme["source_url"],
        "how_to_apply": scheme["how_to_apply"],
        "verification_status": scheme["verification_status"],
        "warnings": warnings,
    }


def relevant_schemes(profile: dict[str, Any]) -> list[dict[str, Any]]:
    """Central schemes plus state schemes for the profile's state (all states if unknown)."""
    state = clean_profile(profile)[0].get("state")
    return [s for s in schemes() if s["state"] is None or state is None or s["state"] == state]


def check_all(profile: dict[str, Any]) -> list[dict[str, Any]]:
    order = {"eligible": 0, "need_more_info": 1, "not_eligible": 2}
    results = [check_scheme(s["id"], profile) for s in relevant_schemes(profile)]
    return sorted(results, key=lambda r: order[r["verdict"]])
