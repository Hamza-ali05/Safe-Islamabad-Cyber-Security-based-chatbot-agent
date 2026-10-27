from __future__ import annotations
import json, re
from datetime import date
from pathlib import Path
from .lang.normalize_roman_urdu import normalize

APP = Path(__file__).parent
DATA, PROMPTS = APP / "data", APP / "prompts"
LANGS = ("en", "ur", "roman")

def has_term(norm: str, term: str) -> bool:
    """ASCII terms match at a word start (so 'abus' matches 'abusive'); Urdu terms are substring matches."""
    if not term:
        return False
    return (" " + term) in (" " + norm) if term.isascii() else term in norm

class KB:
    def __init__(self, data_dir: Path = DATA, prompt_dir: Path = PROMPTS):
        self.data_dir, self.prompt_dir = data_dir, prompt_dir
        raw = json.loads((data_dir / "keywords.json").read_text("utf-8"))
        self.terms = {k: [normalize(t) for t in v] for k, v in raw["terms"].items()}
        self.terms["inscope"] = (self.terms["scope_harm"] + self.terms["tier_high"]
                                 + self.terms["tier_moderate"] + self.terms["tier_low"])
        self.regex = {k: [re.compile(p) for p in v] for k, v in raw["regex"].items()}
        self.markers = set(raw["roman_markers"])
        self.greetings = {normalize(g) for g in raw["greetings"]}
        self.followups = {normalize(g) for g in raw["followup_words"]}
        self.load_contacts()
        self.legal = json.loads((data_dir / "legal_kb.json").read_text("utf-8"))
        platforms_path = data_dir / "platforms.json"
        self.platforms = json.loads(platforms_path.read_text("utf-8")) if platforms_path.exists() else {"platforms": []}
        scenarios_path = data_dir / "scenarios.json"
        self.scenarios = json.loads(scenarios_path.read_text("utf-8")) if scenarios_path.exists() else {"scenarios": []}
        self.system_prompt = (prompt_dir / "system_prompt.md").read_text("utf-8")

    def hits(self, norm: str, category: str) -> list[str]:
        return [t for t in self.terms[category] if has_term(norm, t)]

    def load_contacts(self, path: Path | None = None):
        self.contacts = json.loads((path or self.data_dir / "contacts.json").read_text("utf-8"))
        self.by_id = {e["id"]: e for e in self.contacts["entries"]}

    def cards(self, group: str) -> list[dict]:
        out = []
        for cid in self.contacts["groups"].get(group, []):
            e = self.by_id.get(cid)
            if e and e.get("enabled") and (e.get("phone") or e.get("email") or e.get("url")):
                out.append(e)
        return out

    def whitelist_numbers(self) -> set[str]:
        s = set()
        for e in self.contacts["entries"]:
            if e.get("phone"):
                s.add(re.sub(r"\D", "", e["phone"]))
        return s

    def whitelist_emails(self) -> set[str]:
        return {e["email"].lower() for e in self.contacts["entries"] if e.get("email")}

    def whitelist_urls(self) -> set[str]:
        return {e["url"].lower().rstrip("/") for e in self.contacts["entries"] if e.get("url")}

    def legal_sections(self) -> set[str]:
        return {e["section"] for e in self.legal["entries"]}

    def contacts_stale(self) -> bool:
        limit = self.contacts.get("stale_after_days", 90)
        for e in self.contacts["entries"]:
            if not e.get("enabled"):
                continue
            lv = e.get("last_verified")
            if not lv or (date.today() - date.fromisoformat(lv)).days > limit:
                return True
        return False

    def fixed_text(self, kind: str, lang: str, seed: str = "") -> str:
        name = {"en": "en", "ur": "ur", "roman": "roman"}[lang]
        parts = (self.prompt_dir / f"{kind}_{name}.md").read_text("utf-8").split("\n---\n")
        return parts[sum(map(ord, seed)) % len(parts)].strip()

_kb: KB | None = None
def get_kb() -> KB:
    global _kb
    if _kb is None:
        _kb = KB()
    return _kb
