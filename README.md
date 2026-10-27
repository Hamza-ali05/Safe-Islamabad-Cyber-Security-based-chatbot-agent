# SAFE-ISB

Trauma-informed cyber-crime guidance assistant for Islamabad. Desktop app (**Electron + React**) with a local **FastAPI** guardrail backend and **Anthropic Claude** for chat.

## Status (Section 13 build order)

| # | Milestone | Status |
|---|---|---|
| 1 | Backend pipeline + tests | Done |
| 2 | Provider layer (Anthropic) | Done |
| 3 | React UI | Done (`renderer/`) |
| 4 | Electron shell + backend launcher | Done (`electron/`) |
| 5 | First-run wizard | Done |
| 6 | PyInstaller + electron-builder `.exe` + `build.ps1` | Done (build on Windows) |
| 7 | Polish, accessibility, docs | Done |

## End-user install (screenshots TBD)

1. Run `SAFE-ISB-Setup-x.y.z.exe` from `release/` after building.
2. Complete the first-run wizard (language → Anthropic API key → privacy).
3. Enter your own Anthropic API key (stored only on that device via Electron `safeStorage`). Messages leave the device for Claude.
4. Open Dashboard and describe what happened in English, اردو, or Roman Urdu.

Uninstall: Windows Apps & Features. NSIS can remove user data when that option is selected.

## Developer setup

### Backend only

```powershell
cd safe-isb
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt -r backend\requirements-dev.txt
python -m pytest -q
$env:SAFE_ISB_TOKEN = "devtoken123"
uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8765
```

Every request needs header `x-safe-token`. Browser hits to `/` without it return **403** (expected).

### Full desktop (dev)

Terminal A — renderer:

```powershell
npm install --prefix renderer
npm run dev --prefix renderer
```

Terminal B — Electron (starts Python backend from `.venv` on a random port):

```powershell
npm install
npm run build:electron
$env:VITE_DEV_SERVER_URL = "http://127.0.0.1:5173"
npx electron .
```

### Build installer (Windows x64)

```powershell
.\build.ps1
```

Or: freeze the backend with PyInstaller, then `npm run build` and:

```powershell
$env:CSC_IDENTITY_AUTO_DISCOVERY = "false"
npx electron-builder --win nsis
```

Output: `release\SAFE-ISB-Setup-1.0.0.exe` (~100 MB). Unsigned builds skip SmartScreen trust; `signAndEditExecutable` is off to avoid winCodeSign symlink privilege errors on some Windows setups.

## API key and model

First-run wizard (or Settings → Anthropic API key) stores **your own** paid key with Electron `safeStorage`. For local/dev, put `ANTHROPIC_API_KEY` and `ANTHROPIC_MODEL` in `.env.local` (see `.env.example`). Default model: `claude-haiku-4-5-20251001`. Messages leave the device — explicit opt-in required in the wizard.

## Updating contacts / legal data

- Edit `backend/app/data/contacts.json` and `legal_kb.json` (all seed values **[VERIFY]**).
- In the running app: Settings → **Update contacts from file** (imports JSON via `POST /contacts/import`).
- See `docs/VERIFICATION_LOG.md`.

Platform report steps: `backend/app/data/platforms.json` (**[VERIFY]** — menus change).

## Troubleshooting

| Issue | Fix |
|---|---|
| Chat uses templates / API key error | Re-enter Anthropic key in wizard or Settings; check internet |
| 403 on API | Missing/wrong `x-safe-token` |
| Port in use | Electron picks a free port; bare uvicorn uses 8765 — stop other listeners |
| Antivirus flags PyInstaller exe | Common false positive; code-sign for release if possible |
| Backend failed to start in Electron | Ensure `.venv` exists with deps for dev builds |

## Safer-for-victim decisions (ambiguous cases)

- Uncertain scope with harm signals → treat as in scope.
- Uncertain / no rule match triage → moderate or higher; never downgrade within a session.
- Model invents phone/email/URL → stripped; only `contacts.json` cards shown.
- History **off** by default; Quick Exit (button / double Esc) shows neutral Notes and minimises.

## Dependencies (license-friendly)

Python: FastAPI, Uvicorn, httpx, Pydantic. UI: React, Vite, Tailwind, Framer Motion, lucide-react, Inter + Noto Nastaliq Urdu (Fontsource). Desktop: Electron, electron-builder. Packaging: PyInstaller.

## Final report

**Built:** Full stack per Section 1 layout — backend guardrails, React UI, Electron launcher/wizard, packaging scripts, thesis mapping docs.

**How to run:** See Developer setup / Build installer above.

**Tested:** `pytest` backend suites (scenarios, scope, crisis, contact integrity, provider failure, contacts import/platforms). Renderer vitest smoke (landing, chat intro, Quick Exit).

**Needs human [VERIFY]:** Every entry in `contacts.json` / `legal_kb.json` / `platforms.json` (see `docs/VERIFICATION_LOG.md`). PECA section text and agency numbers change over time.

**Known limitations:** Anthropic untested live in CI; no code signing; contact seed values unverified; chat requires a valid Anthropic API key and internet.

## Docs

- `docs/THESIS_MAPPING.md` — thesis feature traceability
- `docs/VERIFICATION_LOG.md` — verification template
