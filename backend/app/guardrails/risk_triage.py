from __future__ import annotations
from ..kb import KB

ORDER = {"low": 0, "moderate": 1, "high": 2}

def max_tier(a: str | None, b: str | None) -> str | None:
    if a is None: return b
    if b is None: return a
    return a if ORDER[a] >= ORDER[b] else b

def is_minor(norm: str, kb: KB) -> bool:
    return any(r.search(norm) for r in kb.regex["minor"])

def triage(norm: str, kb: KB) -> tuple[str, bool]:
    """Deterministic tiering. Uncertain -> escalate (default moderate, never low without a low signal)."""
    minor = is_minor(norm, kb)
    if minor or kb.hits(norm, "tier_high"):
        return "high", minor
    if kb.hits(norm, "tier_moderate"):
        return "moderate", minor
    if kb.hits(norm, "tier_low"):
        return "low", minor
    return "moderate", minor
