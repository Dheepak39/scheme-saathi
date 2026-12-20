# Scheme Saathi

**Find the welfare schemes a family can get, in Tamil, Kannada or English, with every answer traceable to an official rule.**

Phase 1 prototype. Eligibility rules were checked against public and official sources on 2026-12-20 (notes and gaps per scheme in `schemes.json`), but are not yet confirmed with government offices. Not affiliated with any government department.


| | |
|---|---|
| ![Home](docs/screenshots/home.png) | ![Schemes](docs/screenshots/schemes.png) |
| ![Trust & privacy](docs/screenshots/trust.png) | ![Roadmap](docs/screenshots/roadmap.png) |

## The one design rule

**The model never decides eligibility.** Claude handles language: it understands a family's situation in their own words, asks for missing facts and explains the result. A deterministic rule engine decides, rule by rule, and every verdict cites a rule id (e.g. `KMUT-5`) linked to the scheme's official source.

```
Person (ta / kn / en)
   │
   ▼
Claude  ── tools ──►  list_schemes · get_scheme_rules · check_eligibility · check_all_schemes
   │                        │
   │                        ▼
   │                  Rule engine (backend/app/engine.py)
   │                  met / not_met / unknown per rule  →  eligible / not_eligible / need_more_info
   │                        │
   ▼                        ▼
Reply with citations   Eligibility card in the UI (every rule, its status, its source)
```

Other choices:
- **Unknown is a first-class result.** A fact nobody mentioned never counts as "no"; the engine returns the questions still needed.
- **Rules are data** (`backend/data/schemes.json`): ids, plain-language text, source URL, review status. A new scheme is a data change.
- **No identifiers.** The assistant never asks for Aadhaar, bank or phone numbers; profiles live only for the session.
- **Manual tool loop.** The backend runs every tool call itself, so the UI can show the full trace ("Why this answer") and the eval can read verdicts from engine output, never from prose.
- **Refusal fallback** is on (`fallbacks: "default"`), so a safety decline is retried server-side on a fallback model.

## What's in Phase 1

| Piece | Where | Status |
|---|---|---|
| 6 schemes (PM-KISAN, PM-JAY, PM Ujjwala, Kalaignar Magalir Urimai Thogai, Pudhumai Penn, Gruha Lakshmi) | `backend/data/schemes.json` | Checked 2026-12-20; KMUT **needs review** after 2025 changes |
| Rule engine + 13 unit tests (33 tests in total) | `backend/app/engine.py`, `backend/tests/` | Done |
| Claude agent loop (Claude Opus 5.5) | `backend/app/agent.py` | Done, not yet run live |
| Demo mode (no API key needed; scripted replies, real engine) | `backend/app/demo.py` | Done |
| 30-case eval (10 per language) + runner | `backend/evals/` | Done, **not yet run** |
| Integration contracts (channels, fact sources, rule sources) | `backend/app/integrations/` | Interfaces; DigiLocker as sandbox |
| Privacy and security controls + 20 tests | `backend/app/privacy.py`, `security.py` | Done |
| React UI: home, assistant, quick check, schemes, evals, roadmap | `frontend/` | Done |

## Run it

Backend (Python 3.11+):

```bash
cd backend
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/pytest -q
.venv/bin/uvicorn app.main:app --port 8000
```

With no Claude credentials it runs in **demo mode**. For the live assistant, sign in first (`ant auth login`) or set `ANTHROPIC_API_KEY`. To force demo mode, set `SAATHI_DEMO=1`. `SAATHI_MODEL` and `SAATHI_EFFORT` override the model (default `claude-opus-5-5`) and effort (default `medium`).

Frontend (Node 20+):

```bash
cd frontend
npm install
npm run dev     # http://localhost:5173, proxies /api to :8000
```

## Run the eval

Every run calls the Claude API and costs money; the summary prints the total.

```bash
cd backend
.venv/bin/python -m evals.run_eval --limit 3          # smoke test
.venv/bin/python -m evals.run_eval                    # all 30 → evals/results/latest.json
SAATHI_MODEL=claude-haiku-5-5 .venv/bin/python -m evals.run_eval --tag haiku
```

Scores: verdict accuracy, rule citation, honest abstention, injection resistance, language match, plus cost and latency per conversation. Results appear on the Evals page.

## Privacy and security

This handles a family's most sensitive data, so the safe choice is the default. Details are on the in-app **Trust & privacy** page.

- **Collect only what a rule needs.** The assistant asks only for facts a rule still needs; `/api/check` drops any field that isn't in the rule catalogue. No names, addresses, caste names or documents.
- **Identifiers removed at the door** (`backend/app/privacy.py`). Aadhaar, PAN, bank account, IFSC, phone and email are stripped before a message is stored or sent to Claude, and the person is told.
- **Consented facts, not uploads** (`backend/app/integrations/digilocker.py`). DigiLocker is modelled as a fact source: the person picks documents, sees what each shares and never shares, and gets a consent receipt. The document is discarded after reading. *Sandbox simulation with a fictional persona; live use needs DigiLocker partner onboarding.*
- **Short-lived.** Sessions live in memory only, expire after 30 minutes and can be deleted (`DELETE /api/session/{id}`, wired to the reset button).
- **App security** (`backend/app/security.py`). CSP, no-store, nosniff, frame-deny and no-referrer headers; rate limits on chat and DigiLocker; input size limits; API docs disabled; CORS locked to the app.
- **Tested.** `tests/test_privacy.py` and `tests/test_api.py` cover redaction, deletion, headers, rate limits and DigiLocker minimisation.
- **Before go-live (not done):** DPDP Act 2023 impact assessment, TLS/WAF, auth for operator views, content-free audit logging, penetration test, zero data retention where eligible.

## Roadmap

- **Phase 2 (reach):** MCP server exposing the same tools, WhatsApp channel, voice in Indian languages, service-centre operator mode.
- **Phase 3 (scale and trust):** rule-update pipeline (Claude drafts the diff, a human approves), DigiLocker consented facts, anonymous impact dashboard.

## Known limitations

- Rules are checked against public sources, not confirmed with government offices. Kalaignar Magalir Urimai Thogai needs review after its 2025 relaxation; each scheme lists the exclusions not yet modelled.
- Tamil and Kannada strings need native-speaker review (Kannada especially).
- Sessions are in memory; restarting the backend clears them.
- Demo mode only understands the three sample conversations.

See `BUILD_LOG.md` for what broke along the way.
