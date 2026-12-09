# Applicable Checklist

> The current-scope subset of [`MASTER-CHECKLIST.md`](MASTER-CHECKLIST.md), with
> status and evidence. The full generated matrix is
> [`MASTER-CHECKLIST-STATUS.md`](MASTER-CHECKLIST-STATUS.md).

**Last updated:** 2026-12-09
**Scope:** Phase 0 — repository, architecture & governance foundation

At Phase 0 there is no product code, so this checklist covers the **governance
foundation** in full and records the product domains as `Open`/`Deferred` to
their phases. An item is `Implemented` only with evidence.

## Status summary (Phase 0 scope)

| Status | Count (GOV) |
|---|---:|
| Implemented | 15 |
| Partial | 0 |
| Open | 0 |
| Deferred | 0 |
| N/A | 0 |

## 1. Governance & documentation (`GOV`)

| ID | Item | Status | Evidence |
|---|---|---|---|
| CP-GOV-001 | Documentation index maintained | Implemented | `docs/README.md` |
| CP-GOV-002 | AGENTS.md constitution is binding | Implemented | `AGENTS.md` |
| CP-GOV-003 | OpenCode configuration verified | Implemented | `opencode.jsonc` ($schema; v2.5.0) |
| CP-GOV-004 | Quality Gates defined | Implemented | `docs/engineering/QUALITY-GATES.md` |
| CP-GOV-005 | Phase Gates defined | Implemented | `docs/engineering/PHASE-GATES.md` |
| CP-GOV-006 | Regression Guard protocol | Implemented | `AGENTS.md` §6.1; `docs/engineering/REGRESSION-GUARD.md` |
| CP-GOV-007 | ADR system | Implemented | `docs/engineering/adr/README.md`, `TEMPLATE.md` |
| CP-GOV-008 | Change templates | Implemented | `docs/templates/*` |
| CP-GOV-009 | Checklist with stable IDs | Implemented | `docs/engineering/MASTER-CHECKLIST.md` |
| CP-GOV-010 | Generated status + consistency validation | Implemented | `scripts/checklist/generate-status.mjs` |
| CP-GOV-011 | CI documentation checks | Implemented | `.github/workflows/docs-check.yml` |
| CP-GOV-012 | AI development environment documented | Implemented | `docs/development/AI_DEVELOPMENT_ENVIRONMENT.md` |
| CP-GOV-013 | Security tooling documented | Implemented | `docs/development/SECURITY_TOOLING.md` |
| CP-GOV-014 | Skills catalog maintained | Implemented | `docs/development/SKILLS_CATALOG.md` |
| CP-GOV-015 | Resumable project status | Implemented | `PROJECT_STATUS.md` |

## 2. Product domains (deferred to their phases)

The remaining domains are intentionally `Open`/`Deferred` until their phase. They
are tracked in the generated matrix; a representative mapping:

| Domain | Phase | Rationale |
|---|---|---|
| `PRD`, `ARCH`, `FE`, `BE`, `DB`, `AUTH`, `TEST`, `A11Y`, `OPS` | Phase 1 | Core foundation begins after Phase 0 `PASS` |
| `CUR`, `ASMT` | Phase 2–3 | Curriculum and assessment |
| `IDE`, `EXEC` | Phase 4 | Real C# execution requires the foundation |
| `AI` | Phase 6 | Tutor needs curriculum, progress, and tools first |
| `PERF` | Phase 9 | Optimized after features exist |

## Rules

- No `Implemented` without evidence.
- Every new feature updates at least one ID or an ADR.
- A `FAIL` gate blocks the next phase.
