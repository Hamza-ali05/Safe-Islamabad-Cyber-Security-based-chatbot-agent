from __future__ import annotations
import asyncio, hmac, json, os
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel
from .kb import get_kb
from .pipeline import SessionState, handle_message
from .providers.anthropic import AnthropicProvider

SESSIONS: dict[str, SessionState] = {}
CONFIG = {
    "provider": "anthropic",
    "model": None,
    "anthropic_key": os.environ.get("ANTHROPIC_API_KEY") or os.environ.get("SAFE_ISB_ANTHROPIC_KEY"),
    "anthropic_model": (
        os.environ.get("ANTHROPIC_MODEL")
        or os.environ.get("SAFE_ISB_ANTHROPIC_MODEL")
        or "claude-haiku-4-5-20251001"
    ),
}

app = FastAPI(title="SAFE-ISB backend", docs_url=None, redoc_url=None)
app.add_middleware(CORSMiddleware, allow_origins=os.environ.get("SAFE_ISB_ORIGINS", "app://safe-isb").split(","),
                   allow_methods=["GET", "POST", "DELETE"], allow_headers=["x-safe-token", "content-type"])

@app.middleware("http")
async def require_token(request: Request, call_next):
    if request.method != "OPTIONS":
        expected = os.environ.get("SAFE_ISB_TOKEN", "")
        given = request.headers.get("x-safe-token", "")
        if not expected or not hmac.compare_digest(expected, given):
            return JSONResponse({"detail": "forbidden"}, status_code=403)
    return await call_next(request)

def make_provider():
    key = (
        CONFIG.get("anthropic_key")
        or os.environ.get("ANTHROPIC_API_KEY")
        or os.environ.get("SAFE_ISB_ANTHROPIC_KEY")
        or ""
    )
    model = (
        CONFIG.get("anthropic_model")
        or os.environ.get("ANTHROPIC_MODEL")
        or os.environ.get("SAFE_ISB_ANTHROPIC_MODEL")
        or "claude-haiku-4-5-20251001"
    )
    return AnthropicProvider(key, model)

class ChatIn(BaseModel):
    session_id: str
    text: str
    language: str = "auto"

class SettingsIn(BaseModel):
    provider: str = "anthropic"
    model: str | None = None
    anthropic_key: str | None = None
    anthropic_model: str | None = None

@app.get("/health")
def health():
    kb = get_kb()
    return {"ok": True, "contacts_stale": kb.contacts_stale()}

@app.get("/contacts")
def contacts():
    kb = get_kb()
    return {"entries": [e for e in kb.contacts["entries"] if e.get("enabled")],
            "agency_note": kb.contacts["agency_note"], "stale": kb.contacts_stale()}

@app.post("/contacts/import")
async def contacts_import(request: Request):
    """Replace in-memory contacts from a validated contacts.json body."""
    try:
        data = await request.json()
    except Exception:
        return JSONResponse({"detail": "invalid json"}, status_code=400)
    if not isinstance(data, dict) or "entries" not in data or "groups" not in data:
        return JSONResponse({"detail": "contacts.json must include entries and groups"}, status_code=400)
    for e in data["entries"]:
        if not isinstance(e, dict) or "id" not in e or "name" not in e:
            return JSONResponse({"detail": "each entry needs id and name"}, status_code=400)
    kb = get_kb()
    kb.contacts = data
    kb.by_id = {e["id"]: e for e in data["entries"]}
    return {"ok": True, "stale": kb.contacts_stale()}

@app.get("/platforms")
def platforms():
    kb = get_kb()
    return kb.platforms

@app.post("/settings")
def settings(s: SettingsIn):
    CONFIG["provider"] = s.provider or "anthropic"
    if s.anthropic_model:
        CONFIG["anthropic_model"] = s.anthropic_model
    if s.anthropic_key:
        CONFIG["anthropic_key"] = s.anthropic_key
    if s.model:
        CONFIG["model"] = s.model
    return {"ok": True}

@app.delete("/session/{sid}")
def clear(sid: str):
    SESSIONS.pop(sid, None)
    return {"ok": True}

@app.post("/chat")
async def chat(body: ChatIn):
    state = SESSIONS.setdefault(body.session_id, SessionState())

    async def gen():
        yield json.dumps({"type": "status", "phase": "thinking"}) + "\n"
        res = await handle_message(body.text, state, make_provider(), body.language)
        yield json.dumps({"type": "meta", "kind": res.kind, "tier": res.tier, "language": res.language,
                          "cards": res.cards, "notice": res.notice}, ensure_ascii=False) + "\n"
        words = res.text.split(" ")
        for i in range(0, len(words), 8):
            yield json.dumps({"type": "text", "delta": " ".join(words[i:i + 8]) + " "}, ensure_ascii=False) + "\n"
            await asyncio.sleep(0)  # flush to client
        yield json.dumps({"type": "done"}) + "\n"

    return StreamingResponse(gen(), media_type="application/x-ndjson")
