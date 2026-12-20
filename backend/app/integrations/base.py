"""Interfaces every future integration implements. Phase 1 ships the contracts, not the adapters."""

from __future__ import annotations

from typing import Any, Protocol


class Channel(Protocol):
    """A way for a person to reach the assistant (web, WhatsApp, IVR/voice, a CSC operator console)."""

    name: str

    def receive(self, raw_event: dict[str, Any]) -> tuple[str, str]:
        """Turn an incoming event into (conversation_id, user_text). Voice channels transcribe here."""
        ...

    def send(self, conversation_id: str, reply_text: str, results: list[dict[str, Any]]) -> None:
        """Deliver a reply. Voice channels synthesise speech; WhatsApp renders the eligibility card as a message."""
        ...


class FactSource(Protocol):
    """A consented source of verified facts about a family (e.g. DigiLocker documents)."""

    name: str

    def fetch_facts(self, consent_token: str) -> dict[str, Any]:
        """Return profile fields (keys from schemes.json 'fields'). Must never return raw identifiers."""
        ...


class RuleSource(Protocol):
    """Where scheme rules come from. Every change goes through human review before it reaches the engine."""

    name: str

    def propose_updates(self) -> list[dict[str, Any]]:
        """Return proposed rule diffs with their source URL, for a reviewer to approve."""
        ...
