"""SAFE-ISB request pipeline. The model is one stage; the app stays safe if it misbehaves."""
from __future__ import annotations
from dataclasses import dataclass, field
from .kb import KB, LANGS, get_kb
from .lang.normalize_roman_urdu import normalize
from .lang.detect import detect_language, script_name, language_name
from .guardrails.crisis import is_crisis
from .guardrails.risk_triage import triage, max_tier
from .guardrails import scope_gate as sg
from .guardrails.output_check import sanitize, validate, render_tokens, looks_structured
from .providers.base import LLMProvider, ProviderError, complete
from . import templates as T

# Contact cards for high/crisis only after enough user replies (crisis EMERGENCY still immediate).
CONTACTS_AFTER_USER_TURNS = 10
TIER_TOKENS = {"low": [], "moderate": [], "high": ["EMERGENCY", "NCCIA", "DRF"]}
TIER_FORCE = {"low": [], "moderate": [], "high": ["EMERGENCY", "NCCIA", "DRF"]}
HINTS = {
    "low": (
        "INTAKE MODE: Ask exactly one short clarifying question this turn "
        "(platform, what happened, how long, threats, images, money asked, age). "
        "Do not give a full advice list until you know the harassment type. "
        "Do NOT output [[CONTACTS:...]] tokens or phone numbers. Do not push NCCIA yet. "
        "Never use markdown (no ** or __)."
    ),
    "moderate": (
        "INTAKE then GUIDE: If you still lack key facts, ask exactly one clarifying question. "
        "Once you know the type (blackmail, fake profile, hacked account, stalking, threats, fraud), "
        "give 3–5 short tailored steps (evidence, block, platform report, passwords/2FA). "
        "You may say reporting to NCCIA is possible later — no phone numbers, no [[CONTACTS:...]] tokens. "
        "Never use markdown (no ** or __)."
    ),
    "high": (
        "Serious case: safety first. Do not pay or negotiate. Preserve evidence. "
        "One next step at a time. Encourage a trusted person. "
        "Never use markdown (no ** or __)."
    ),
}

@dataclass
class SessionState:
    in_scope: bool = False
    tier: str | None = None
    language: str = "en"
    turns: int = 0
    history: list = field(default_factory=list)  # memory only; never logged

@dataclass
class Result:
    kind: str            # crisis | refusal | greeting | answer | fallback
    text: str
    tier: str | None
    language: str
    cards: list = field(default_factory=list)
    model_calls: int = 0
    provider_error: str | None = None
    notice: str | None = None

def _contacts_unlocked(state: SessionState) -> bool:
    return state.turns > CONTACTS_AFTER_USER_TURNS

def _build_messages(kb: KB, state: SessionState, text: str, tier: str, lang: str, minor: bool) -> list[dict]:
    hints = HINTS[tier]
    if minor:
        hints += " The person may be under 18: urge a trusted adult."
        if _contacts_unlocked(state):
            hints += " Include child-protection contact tokens when allowed."
    if tier == "high" and _contacts_unlocked(state):
        hints += " Include the contact tokens so verified emergency and NCCIA cards appear."
    elif tier == "high":
        hints += " Do NOT output [[CONTACTS:...]] yet — keep asking/guiding; contacts unlock later."
    groups = TIER_TOKENS[tier] if _contacts_unlocked(state) else []
    tokens = (
        " ".join(f"[[CONTACTS:{g}]]" for g in groups)
        if groups
        else "(none this turn — do not invent numbers; do not write contact tokens)"
    )
    sysmsg = kb.system_prompt.format(language=language_name(lang), script=script_name(lang), tier=tier.upper(),
                                     scenario_hints=hints, allowed_contact_tokens=tokens)
    return [{"role": "system", "content": sysmsg}, *state.history[-8:], {"role": "user", "content": text}]

async def handle_message(text: str, state: SessionState, provider: LLMProvider,
                         lang_override: str = "auto", kb: KB | None = None) -> Result:
    kb = kb or get_kb()
    calls = 0
    norm = normalize(text)
    detected = detect_language(text, kb.markers)
    if lang_override in LANGS:
        lang = lang_override
    elif detected == "en" and len(norm.split()) <= 3 and state.turns > 0:
        lang = state.language
    else:
        lang = detected
    state.language, state.turns = lang, state.turns + 1

    # 2. crisis check (overrides everything) — emergency cards always; other agencies wait
    if is_crisis(norm, kb):
        state.in_scope, state.tier = True, "high"
        body, cards = render_tokens(T.CRISIS[lang], kb, {"EMERGENCY"}, ["EMERGENCY"])
        body = sanitize(body, kb)
        return Result("crisis", body, "high", lang, cards)

    # 3. scope gate — rules only (no extra LLM call; uncertain → in, safer + faster)
    decision = sg.rule_decision(norm, state.in_scope, kb)
    if decision == "uncertain":
        decision = "in"
    if decision == "greeting":
        return Result("greeting", kb.fixed_text("intro", lang), None, lang, model_calls=calls)
    if decision == "out":
        return Result("refusal", kb.fixed_text("refusal", lang, norm), None, lang, model_calls=calls)
    state.in_scope = True

    # 4. risk triage (rules decide; never downgrade within a session)
    tier, minor = triage(norm, kb)
    tier = max_tier(tier, state.tier)
    state.tier = tier

    # 5-7. one LLM try (short), then template — avoid 2× waits of minutes
    messages = _build_messages(kb, state, text, tier, lang, minor)
    if len(messages) > 9:
        messages = [messages[0], *messages[-8:]]
    unlock = _contacts_unlocked(state)
    allowed = set(TIER_TOKENS[tier]) if unlock else set()
    force = TIER_FORCE[tier] if unlock else []
    reply, err = None, None
    try:
        calls += 1
        raw = await complete(provider, messages, {"temperature": 0.2, "max_tokens": 500})
        ok, cleaned = validate(raw, lang, kb)
        # ponytail: language gate can reject good Claude replies; keep text if non-empty
        if ok:
            reply = sanitize(cleaned, kb)
        elif raw and raw.strip() and not looks_structured(raw):
            reply = sanitize(raw, kb)
    except ProviderError as e:
        err = e.code
    kind = "answer"
    if reply is None:
        kind = "fallback"
        reply = T.TIER[tier][lang]
    if minor:
        reply += "\n\n" + T.MINOR_NOTE[lang]
    body, cards = render_tokens(reply, kb, allowed, force)
    body = sanitize(body, kb)
    if unlock and minor:
        cards += [c for c in kb.cards("CHILD") if c not in cards]
    if kind == "answer":
        state.history += [{"role": "user", "content": text}, {"role": "assistant", "content": body}]
        state.history = state.history[-6:]
    notice = None
    if err:
        notice = (T.NOTICE.get(err) or T.NOTICE["provider_error"])[lang] + f" [{err}]"
    return Result(kind, body, tier, lang, cards, calls, err, notice)
