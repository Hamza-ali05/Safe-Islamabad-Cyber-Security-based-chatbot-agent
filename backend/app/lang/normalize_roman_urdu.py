from __future__ import annotations
import re, unicodedata

_DIGITS = str.maketrans("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩", "01234567890123456789")
_CHARS = str.maketrans({"ي": "ی", "ى": "ی", "ك": "ک", "ة": "ہ", "ۀ": "ہ",
                        "\u200c": " ", "\u200d": "", "’": "'", "‘": "'", "`": "'"})
_DIACRITICS = re.compile("[\u064B-\u065F\u0670\u06D6-\u06ED]")
_PUNCT = re.compile(r"[^\w\s]", re.UNICODE)

_VARIANTS = {
    "blackmel": "blackmail", "blakmail": "blackmail", "blackmell": "blackmail", "blackmailing": "blackmail",
    "tasver": "tasveer", "tasvir": "tasveer", "tasweer": "tasveer", "taswir": "tasveer",
    "tasveeron": "tasveer", "tasveren": "tasveer",
    "dhamkee": "dhamki", "dhamky": "dhamki", "dhamkiyan": "dhamki", "dhamkiya": "dhamki",
    "hakk": "hack", "hak": "hack", "hakd": "hacked",
    "fb": "facebook", "insta": "instagram", "whatsap": "whatsapp", "wa": "whatsapp",
    "paise": "paisay", "paisey": "paisay", "pese": "paisay", "paisa": "paisay",
    "chahti": "chahta", "chahte": "chahta", "chahtay": "chahta",
    "rhi": "raha", "rha": "raha", "rahi": "raha",
    "kr": "kar", "krna": "karna", "nhi": "nahi", "nahin": "nahi", "nai": "nahi",
    "mjhe": "mujhe", "mujhy": "mujhe", "mujhay": "mujhe",
    "hoon": "hun", "hu": "hun",
    "pichha": "peecha", "pichhe": "peecha", "peechha": "peecha", "peeche": "peecha",
    "gaali": "gali", "galiyan": "gali", "galian": "gali",
}

def normalize(text: str) -> str:
    t = unicodedata.normalize("NFKC", text).translate(_DIGITS).translate(_CHARS)
    t = _DIACRITICS.sub("", t).lower().replace("'", "")
    t = _PUNCT.sub(" ", t)
    return " ".join(_VARIANTS.get(w, w) for w in t.split())
