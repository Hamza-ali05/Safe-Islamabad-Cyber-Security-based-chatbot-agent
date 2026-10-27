from __future__ import annotations
import re
from ..kb import KB
from ..lang.detect import detect_language

TOKEN_RE = re.compile(r"\[\[CONTACTS:([A-Z_]+)\]\]")
_EMAIL = re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+")
_URL = re.compile(r"https?://\S+|www\.\S+")
_NUM = re.compile(r"(?<![\w])\+?\d[\d\s\-]{2,}\d(?![\w])")
_SECTION = re.compile(r"\b[Ss]ection\s+(\d+[A-Za-z]?)")
_PENALTY = re.compile(r"\b(?:\d+|one|two|three|five|seven|ten|fourteen)[- ]years?(?:'s)?\s+(?:of\s+)?(?:imprisonment|jail|prison)\b"
                      r"|\bfine\s+of\s+(?:Rs\.?|PKR)\s*[\d,]+", re.I)

_MD_BOLD = re.compile(r"\*\*|__")

def sanitize(text: str, kb: KB) -> str:
    """Strip markdown bold markers, invented contact details, and unverified legal specifics."""
    text = _MD_BOLD.sub("", text)
    ok_nums, ok_mail, ok_url = kb.whitelist_numbers(), kb.whitelist_emails(), kb.whitelist_urls()
    text = _EMAIL.sub(lambda m: m.group(0) if m.group(0).lower() in ok_mail else "", text)
    text = _URL.sub(lambda m: m.group(0) if m.group(0).lower().rstrip("/.,)") in ok_url else "", text)
    def num(m):
        digits = re.sub(r"\D", "", m.group(0))
        if digits in ok_nums:
            return m.group(0)
        if len(digits) == 4 and digits[:2] in ("19", "20"):
            return m.group(0)  # a year such as 2016
        if len(digits) <= 2:
            return m.group(0)
        return ""
    text = _NUM.sub(num, text)
    ok_sec = kb.legal_sections()
    text = _SECTION.sub(lambda m: m.group(0) if m.group(1) in ok_sec else "the relevant PECA provision", text)
    text = _PENALTY.sub("penalties set by law", text)
    return re.sub(r"[ \t]{2,}", " ", text).strip()

def looks_structured(text: str) -> bool:
    t = text.strip()
    return (not t) or "```" in t or t[0] in "{[" or bool(re.search(r'"\w+"\s*:\s*', t))

def render_tokens(text: str, kb: KB, allowed: set[str], force: list[str]) -> tuple[str, list[dict]]:
    """Replace [[CONTACTS:X]] tokens by verified cards. Unknown tokens are dropped. `force` groups are always shown."""
    groups: list[str] = []
    for m in TOKEN_RE.finditer(text):
        g = m.group(1)
        if g in allowed and g not in groups:
            groups.append(g)
    for g in force:
        if g not in groups:
            groups.append(g)
    text = TOKEN_RE.sub("", text)
    text = re.sub(r"\n{3,}", "\n\n", text).strip()
    cards, seen = [], set()
    for g in groups:
        for e in kb.cards(g):
            if e["id"] not in seen:
                seen.add(e["id"]); cards.append(e)
    return text, cards

def validate(text: str, target_lang: str, kb: KB) -> tuple[bool, str]:
    """Returns (ok, cleaned_text). ok=False means regenerate / fall back."""
    if looks_structured(text):
        return False, text
    cleaned = text
    if detect_language(re.sub(r"\[\[CONTACTS:[A-Z_]+\]\]", "", cleaned), kb.markers) != target_lang:
        return False, cleaned
    return True, cleaned
