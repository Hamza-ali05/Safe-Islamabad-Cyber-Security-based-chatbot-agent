from __future__ import annotations
import re
from .normalize_roman_urdu import normalize

_ARABIC = re.compile(r"[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]")
_LATIN = re.compile(r"[A-Za-z]")
_SUFFIXES = ("ao", "ein", "ega", "egi", "ayi", "aye", "ogay", "ogi")

def detect_language(text: str, markers: set[str]) -> str:
    """Returns 'ur' (Urdu script), 'roman' (Roman Urdu) or 'en'."""
    ar, la = len(_ARABIC.findall(text)), len(_LATIN.findall(text))
    if ar and ar / (ar + la) >= 0.4:
        return "ur"
    toks = normalize(text).split()
    if not toks:
        return "en"
    # character-level heuristic: typical Roman Urdu verb/plural endings count as half a marker
    suffix = sum(0.5 for t in toks if t not in markers and len(t) >= 4 and t.endswith(_SUFFIXES))
    m = sum(1 for t in toks if t in markers) + suffix
    ratio = m / len(toks)
    if (m >= 2 and ratio >= 0.2) or (m >= 1 and ratio >= 0.5):
        return "roman"
    return "en"

def script_name(lang: str) -> str:
    return {"en": "Latin script (English)", "ur": "Urdu (Nastaliq/Arabic) script",
            "roman": "Latin script (Roman Urdu)"}[lang]

def language_name(lang: str) -> str:
    return {"en": "English", "ur": "Urdu", "roman": "Roman Urdu"}[lang]
