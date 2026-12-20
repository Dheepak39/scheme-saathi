"""Data minimisation at the edge.

Scheme Saathi needs facts about a family (state, age, income band...), never identifiers.
Anything that looks like an identifier is removed from a message *before* it is stored,
logged or sent to the model, and the person is told what was removed.
"""

from __future__ import annotations

import re

# Order matters: more specific patterns first, generic long numbers last.
PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("email address", re.compile(r"\b[\w.+-]+@[\w-]+\.[\w.-]+\b")),
    ("PAN number", re.compile(r"\b[A-Z]{5}\d{4}[A-Z]\b", re.IGNORECASE)),
    ("IFSC code", re.compile(r"\b[A-Z]{4}0[A-Z0-9]{6}\b")),
    ("Aadhaar number", re.compile(r"(?<!\d)\d{4}[\s-]?\d{4}[\s-]?\d{4}(?!\d)")),
    ("phone number", re.compile(r"(?<!\d)(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}(?!\d)")),
    ("account or ID number", re.compile(r"(?<!\d)\d{9,18}(?!\d)")),
]


def redact(text: str) -> tuple[str, list[str]]:
    """Return (text with identifiers replaced, sorted list of identifier types removed)."""
    found: set[str] = set()
    for label, pattern in PATTERNS:
        if pattern.search(text):
            found.add(label)
            text = pattern.sub(f"[removed {label}]", text)
    return text, sorted(found)


# What the service holds, for the Trust page and for audits. Keep in sync with the code.
DATA_INVENTORY = {
    "collected": [
        {"item": "Eligibility facts", "examples": "state, age, gender, income, land, ration-card role", "why": "Needed to evaluate scheme rules", "where": "Server memory, this session only", "kept": "Until you delete it, or 30 minutes of inactivity"},
        {"item": "Conversation text (identifiers removed)", "examples": "what you type, after redaction", "why": "So the assistant can follow the conversation", "where": "Server memory; sent to the Claude API to generate replies", "kept": "Until you delete it, or 30 minutes of inactivity"},
    ],
    "not_collected": [
        "Aadhaar, PAN, bank account, IFSC, phone numbers or email (removed automatically if typed)",
        "Names, addresses or exact dates of birth",
        "Caste or community name (only whether the family is in an eligible category)",
        "Document images or uploads (DigiLocker shares facts, not files)",
        "Accounts, cookies for tracking, or analytics on individuals",
    ],
}
