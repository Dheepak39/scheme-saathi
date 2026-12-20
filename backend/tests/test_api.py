import os

os.environ["SAATHI_DEMO"] = "1"

from fastapi.testclient import TestClient  # noqa: E402

from app import agent  # noqa: E402
from app.main import app  # noqa: E402

client = TestClient(app)


def test_security_headers_present():
    r = client.get("/api/health")
    assert r.headers["x-content-type-options"] == "nosniff"
    assert r.headers["cache-control"] == "no-store"
    assert r.headers["x-frame-options"] == "DENY"


def test_docs_disabled():
    assert client.get("/docs").status_code == 404
    assert client.get("/openapi.json").status_code == 404


def test_chat_redacts_identifiers():
    r = client.post("/api/chat", json={"message": "My Aadhaar is 2345 6789 0123, can I get Gruha Lakshmi?"}).json()
    assert r["redactions"] == ["Aadhaar number"]


def test_session_can_be_deleted():
    sid = client.post("/api/chat", json={"message": "hello"}).json()["session_id"]
    assert sid in agent.SESSIONS
    assert client.delete(f"/api/session/{sid}").json() == {"deleted": True}
    assert sid not in agent.SESSIONS


def test_quick_check_is_stateless_and_drops_unknown_fields():
    r = client.post("/api/check", json={"profile": {"state": "TN", "aadhaar_number": "234567890123"}}).json()
    assert r["profile"] == {"state": "TN"}


def test_digilocker_shares_facts_not_identifiers():
    r = client.post("/api/digilocker/fetch", json={"documents": ["aadhaar_ekyc", "community_certificate"]}).json()
    assert set(r["facts"]) == {"age", "gender", "state", "poor_household_declaration"}
    flat = str(r)
    assert "Meena" not in flat and "4821" not in flat and "1982" not in flat
    assert r["receipt"]["documents_stored"] is False


def test_digilocker_rejects_unknown_document():
    assert client.post("/api/digilocker/fetch", json={"documents": ["passport"]}).status_code == 400


def test_rate_limit_on_chat():
    codes = [client.post("/api/digilocker/fetch", json={"documents": ["ration_card"]}).status_code for _ in range(12)]
    assert 429 in codes


def test_no_credits_falls_back_to_demo_with_clear_notice(monkeypatch):
    import anthropic
    import httpx2 as httpx

    class NoCredits:
        class beta:
            class messages:
                @staticmethod
                def create(**_):
                    raise anthropic.BadRequestError(
                        "Your credit balance is too low to access the Anthropic API.",
                        response=httpx.Response(400, request=httpx.Request("POST", "https://api.anthropic.com/v1/messages")),
                        body=None,
                    )

    monkeypatch.setattr(agent, "has_credentials", lambda: True)
    monkeypatch.setattr(agent.anthropic, "Anthropic", lambda: NoCredits())
    r = client.post("/api/chat", json={"message": "hello"}).json()
    assert r["mode"] == "demo"
    assert "no API credits" in r["notice"]
