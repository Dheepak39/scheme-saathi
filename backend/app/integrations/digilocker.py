"""DigiLocker as a consented *fact* source: SANDBOX SIMULATION.

A real integration needs DigiLocker partner (Requester) onboarding and its OAuth consent
flow. This sandbox models the shape of that flow so the privacy design can be shown
and tested now:

  1. The person picks which documents to share, and sees exactly which facts each one
     yields and which details are never shared.
  2. Facts are derived from the document, and the document itself is discarded
     immediately. No file is uploaded, stored or sent to the model.
  3. Only fields that a scheme rule actually uses are returned (data minimisation).
  4. An audit receipt records what was read, for what purpose, and what was withheld.

All data below is a fictional sandbox persona.
"""

from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import Any

from .. import engine

# Fictional sandbox persona: Meena, 44, Madurai, woman head of household.
_SANDBOX_DOCUMENTS: dict[str, dict[str, Any]] = {
    "aadhaar_ekyc": {
        "title": "Aadhaar eKYC",
        "issuer": "UIDAI",
        "raw": {"name": "Meena S", "aadhaar_number": "XXXX-XXXX-4821", "date_of_birth": "1982-03-14", "gender": "F", "address": "Madurai, Tamil Nadu"},
        "derive": lambda raw: {"age": _age(raw["date_of_birth"]), "gender": "female" if raw["gender"] == "F" else "male", "state": "TN"},
        "withheld": ["Name", "Aadhaar number", "Exact date of birth", "Address"],
    },
    "income_certificate": {
        "title": "Income certificate",
        "issuer": "Revenue Department, Govt. of Tamil Nadu",
        "raw": {"holder": "Meena S", "annual_income": 168000, "certificate_no": "TN/MDU/2026/88213"},
        "derive": lambda raw: {"annual_family_income": raw["annual_income"]},
        "withheld": ["Name", "Certificate number"],
    },
    "ration_card": {
        "title": "Ration card (smart card)",
        "issuer": "Civil Supplies Department, Govt. of Tamil Nadu",
        "raw": {"card_no": "33/MDU/0045512", "head_of_family": "Meena S", "applicant_is_head": True, "category": "PHH", "members": 4},
        "derive": lambda raw: {"has_ration_card": True, "is_head_of_family": raw["applicant_is_head"]},
        "withheld": ["Card number", "Names of family members", "Card category"],
    },
    "community_certificate": {
        "title": "Community certificate",
        "issuer": "Revenue Department, Govt. of Tamil Nadu",
        "raw": {"holder": "Meena S", "community": "(sandbox value)", "eligible_category": True},
        "derive": lambda raw: {"poor_household_declaration": raw["eligible_category"]},
        "withheld": ["Name", "Caste or community name"],
    },
}


def _age(dob: str) -> int:
    born = datetime.strptime(dob, "%Y-%m-%d").date()
    today = datetime.now(timezone.utc).date()
    return today.year - born.year - ((today.month, today.day) < (born.month, born.day))


def catalogue() -> list[dict[str, Any]]:
    """What can be requested, and exactly what each document would share."""
    fields = engine.fields()
    out = []
    for doc_id, doc in _SANDBOX_DOCUMENTS.items():
        shared = list(doc["derive"](doc["raw"]).keys())
        out.append({
            "id": doc_id,
            "title": doc["title"],
            "issuer": doc["issuer"],
            "shares": [fields[f]["label"] for f in shared],
            "never_shares": doc["withheld"],
        })
    return out


def fetch_facts(document_ids: list[str], purpose: str) -> dict[str, Any]:
    """Simulate a consented fetch. Returns derived facts plus an audit receipt; raw documents are discarded."""
    used_fields = {leaf["field"] for s in engine.schemes() for c in s["criteria"] for leaf in c.get("any_of", [c])}
    facts: dict[str, Any] = {}
    read: list[str] = []
    for doc_id in document_ids:
        doc = _SANDBOX_DOCUMENTS.get(doc_id)
        if doc is None:
            raise KeyError(f"Unknown document '{doc_id}'")
        derived = doc["derive"](doc["raw"])  # raw stays inside this function
        facts.update({k: v for k, v in derived.items() if k in used_fields})
        read.append(doc["title"])
    return {
        "facts": facts,
        "receipt": {
            "consent_id": uuid.uuid4().hex[:12],
            "provider": "DigiLocker (sandbox simulation)",
            "purpose": purpose,
            "documents_read": read,
            "facts_shared": sorted(facts.keys()),
            "documents_stored": False,
            "sent_to_model": "Facts only, and only if you then chat with the assistant",
            "issued_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        },
    }
