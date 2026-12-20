"""Integration points planned beyond Phase 1.

Each integration plugs into the same core: the rule engine decides, Claude talks.
Channels (WhatsApp, voice) change how people reach the assistant; data integrations
(DigiLocker, myScheme) change how facts and rules arrive. None of them can change
how eligibility is decided.
"""

from .base import Channel, FactSource, RuleSource
from .registry import INTEGRATIONS

__all__ = ["Channel", "FactSource", "RuleSource", "INTEGRATIONS"]
