# Project Status

> **Resumable status file.** Read this first after any context limit or
> interruption. Keep it accurate: never mark work complete without evidence
> (`AGENTS.md` §3).

- **Product:** CodePilot Academy
- **Repository:** `codepilot-academy`
- **Current phase:** Phase 0 — Repository, architecture & engineering-governance foundation
- **Last updated:** 2026-12-09
- **Product code:** not started (by design — Phase 0 establishes governance first)

---

## Phase 0 objective

Establish a maintainable documentation and engineering-management system before
any product code is written: gates, checklists, ADRs, templates, project-specific
skills/agents/commands, and automation that enforces consistency.

## Phase 0 deliverables

| # | Deliverable | Status | Evidence |
|---:|---|---|---|
| 1 | `AGENTS.md` constitution (Turkish) | Done | `AGENTS.md` |
| 2 | Verified OpenCode config (`opencode.jsonc`) | Done | `opencode.jsonc` ($schema v2.5.0) |
| 3 | `docs/README.md` canonical index | Done | `docs/README.md` |
| 4 | Phase Gates / Quality Gates / Regression Guard / engineering checklist system | Done | `docs/engineering/*` |
| 5 | ADR system (README, TEMPLATE, initial ADRs) | Done | `docs/engineering/adr/*` |
| 6 | Templates (ADR / feature / phase-gate / audit) | Done | `docs/templates/*` |
| 7 | Project skills / agents / commands | Done | `.opencode/{skills,agents,commands}` |
| 8 | `PROJECT_STATUS.md` / `README.md` / `ROADMAP.md` | Done | root |
| 9 | Development docs (AI env, OpenCode, security tooling, skills catalog) | Done | `docs/development/*` |
| 10 | Checklist automation + consistency validation | Done | `scripts/checklist/*` |
| 11 | CI docs-gate workflow | Done | `.github/workflows/docs-check.yml` |
| 12 | Phase 0 gate report | Done | `docs/engineering/PHASE-GATES.md` §Phase 0 |

> Status is marked **Done** only where the file/script exists and was validated.
> Verification commands and their outcomes are recorded in the Phase 0 gate
> report.

## How to resume

1. Read `AGENTS.md`, then `docs/README.md`.
2. Read the current phase gate in `docs/engineering/PHASE-GATES.md`.
3. Run the docs checks: `node scripts/checklist/generate-status.mjs --check`.
4. Pick the next item from the "Phase 0 → Phase 1 hand-off" section below.

## Next step

Proceed to **Phase 1 — Core foundation** (frontend/backend init, PostgreSQL,
migrations, authentication, design system, i18n, themes, CI) only after the
Phase 0 gate reads **PASS**.

## Open items / known limitations

- No MCP servers are enabled yet (Context7 / GitHub / Playwright). They are
  introduced in Phase 1 only when a real need exists, and verified after
  installation (`docs/development/OPENCODE_SETUP.md`).
- CI currently runs documentation checks only; build/test gates arrive with the
  first code in Phase 1.
- `docs/engineering/MASTER-CHECKLIST-STATUS.md` is generated; product items are
  mostly `Open`/`Deferred` at Phase 0 and are expected to be.
