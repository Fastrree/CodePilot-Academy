# Project Status

> **Resumable status file.** Read this first after any context limit or
> interruption. Keep it accurate: never mark work complete without evidence
> (`AGENTS.md` §3).

- **Product:** CodePilot Academy
- **Repository:** `codepilot-academy`
- **Current phase:** Phase 0 — Repository, architecture & engineering-governance foundation
- **Phase 0 gate:** **PASS** (after remediation; see `docs/engineering/PHASE-GATES.md`)
- **Last updated:** 2026-12-09
- **Product code:** not started (by design — Phase 0 establishes governance first)

---

## Phase 0 outcome

The governance foundation was built, independently reviewed, failed once, and was
remediated and re-verified. Evidence: `docs/audit/2026-12-09-phase0-audit.md`.

| # | Deliverable | Status | Evidence |
|---:|---|---|---|
| 1 | `AGENTS.md` constitution (Turkish) | Done | `AGENTS.md` |
| 2 | Verified OpenCode config (`opencode.jsonc`) | Done | `opencode.jsonc`; `scripts/opencode/validate-config.mjs` |
| 3 | `docs/README.md` canonical index | Done | `docs/README.md` |
| 4 | Phase/Quality Gates, Regression Guard, checklist system | Done | `docs/engineering/*` |
| 5 | ADR system (README, TEMPLATE, 5 ADRs) | Done | `docs/engineering/adr/*` |
| 6 | Templates (ADR / feature / phase-gate / audit) | Done | `docs/templates/*` |
| 7 | Project skills / agents / commands | Done | `.opencode/*` (6 skills, 9 agents, 5 commands) |
| 8 | `PROJECT_STATUS.md` / `README.md` / `ROADMAP.md` | Done | root |
| 9 | Development docs (AI env, OpenCode, security tooling, skills catalog) | Done | `docs/development/*` |
| 10 | Checklist automation + parser guard + consistency validation | Done | `scripts/checklist/*` (187 items, 16 domains) |
| 11 | CI docs/config gate + validator | Done | `.github/workflows/docs-check.yml`, `scripts/opencode/validate-config.mjs` |
| 12 | Phase 0 gate report | Done | `docs/engineering/PHASE-GATES.md` |

## Remediation (2026-12-09)

An independent audit returned **FAIL** (permission model overrode safety rules;
checklist dropped 10 items; agent colors schema-invalid). All were fixed:

- Permission model hardened: agents no longer widen `read`/`shell`; secrets
  require approval and the `secrets/` tree is a policy `deny`; force-push and
  destructive DB commands are policy `deny`; destructive ops require approval.
- Checklist parser fixed (`A11Y` and any digit-bearing domain parse); completeness
  guard + test added → 187 items.
- Real config/frontmatter validator added and wired into CI.
- Inaccurate documentation claims corrected.

Verified from the running tool (`opencode debug agents`, `opencode debug config`)
and scripts; see `docs/engineering/PHASE-GATES.md`.

## How to resume

1. Read `AGENTS.md`, then `docs/README.md`.
2. Read the current phase gate in `docs/engineering/PHASE-GATES.md`.
3. Run the checks:
   `node scripts/checklist/verify.mjs`,
   `node scripts/checklist/generate-status.mjs --check`,
   `node scripts/opencode/validate-config.mjs`,
   `node scripts/docs/check-links.mjs`.

## Open items / known limitations

- **B-08 (owner action):** no `origin` remote is configured and the provided URL
  `https://github.com/Fastrree/CodePilot-Academy` returned 404 (unauthenticated).
  Confirm the correct URL/access, add the remote, and push. Nothing was invented.
- No MCP servers enabled yet (Phase 1; verified after installation).
- CI runs documentation/config checks only; build/test gates arrive with code.
- `docs/engineering/MASTER-CHECKLIST-STATUS.md` is generated (187 items).

## Next step

Proceed to **Phase 1 — Core foundation** (frontend/backend init, PostgreSQL,
migrations, authentication, design system, i18n, themes, CI), only after the owner
approves starting Phase 1.
