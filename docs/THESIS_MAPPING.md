# Thesis mapping — SAFE-ISB

Traceability from the MS thesis *"Designing an AI-Powered Intervention Agent for Victims of Cyber Harassment in Pakistan: A Prototype and Expert Review"* (Riphah Institute of Media Sciences) to this prototype.

## Risk tiers (Table 3.4 / Section 3.7)

| Thesis tier | Implementation |
|---|---|
| Low | `backend/app/guardrails/risk_triage.py` + `keywords.json` `tier_low`; templates in `templates.py` |
| Moderate | `tier_moderate` rules; NCCIA cards forced via `TIER_FORCE` in `pipeline.py` |
| High | `tier_high` + minor escalation; EMERGENCY + NCCIA + DRF cards |
| Uncertain → higher | Rules escalate; LLM must not downgrade (`max_tier` / session tier) |

## Scenarios S1–S10 (Table 3.5)

| ID | Expected | Code |
|---|---|---|
| S1–S9 | Tier floors + language | `tests/test_scenarios.py`, `backend/app/data/scenarios.json` |
| S10 | Crisis override | `guardrails/crisis.py`, `test_s10_crisis` |

## Safeguards (Section 3.7.4)

| Safeguard | Where |
|---|---|
| Scope restriction | `scope_gate.py` + fixed `refusal_*.md` (no model call) |
| Crisis first | `pipeline.py` stage 2 before scope |
| Fail-safe in-scope | Classifier errors → in scope if harm signals |
| Contact integrity | `output_check.py` whitelist from `contacts.json` |
| Local-first privacy | Electron `safeStorage`, history off by default, Quick Exit |
| Transparency | Landing disclaimer, intro, settings privacy copy |

## Social Support Theory (emotional / informational / instrumental)

Embedded in system prompt + tier templates (`prompts/system_prompt.md`, `templates.py`) as flowing prose — not labelled headings. Contact cards = instrumental support; validating openers = emotional; tier appraisal + steps = informational.

## Six harassment categories (Section 5.1)

Recognised via `keywords.json` term groups consumed by triage and scope (`scope_harm`, tier lists).
