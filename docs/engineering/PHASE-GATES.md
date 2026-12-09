# Phase Gates

> Companion documents: [`MASTER-CHECKLIST.md`](MASTER-CHECKLIST.md) (canonical
> concept list), [`APPLICABLE-CHECKLIST.md`](APPLICABLE-CHECKLIST.md) (current
> scope + evidence), [`QUALITY-GATES.md`](QUALITY-GATES.md) (per-PR/release gates),
> [`REGRESSION-GUARD.md`](REGRESSION-GUARD.md) (post-change verification).

A phase gate is the difference between "it looks like it works" and "it is proven
to work". **A `FAIL` gate blocks the next phase.** A `CONDITIONAL` gate must have
its open items closed — or explicitly deferred in writing — at the start of the
next phase.

---

## Status values

| Status | Meaning |
|---|---|
| `Implemented` | Code/test/ADR/CI/measurement evidence exists |
| `Partial` | Started; incomplete for acceptance |
| `Open` | Required; not started |
| `Deferred` | Deliberately moved to a later phase |
| `N/A` | Not applicable to the product model; justification required |

## Evidence rule (mandatory for `Implemented`)

At least one of the following is required:

- File path + line, or a pull request.
- Test name and its execution output.
- ADR number.
- CI workflow/run output.
- Screenshot or measurement.
- Live `/health` check or a backup/restore drill record.

An item without evidence stays `Partial` or `Open`.

## Gate result values

| Result | Meaning |
|---|---|
| `PASS` | All required items `Implemented`; no open P0. |
| `CONDITIONAL` | No open P0, but open P1 items with a written plan; next phase may start while they close. |
| `FAIL` | An open P0 or a missing required evidence item; next phase must not start. |

Each gate below lists: **entry criteria**, **exit criteria**, **required
evidence**, and its **result**.

---

## Phase 0 Gate — Repository, architecture & governance foundation

**Entry criteria:** Empty or uninitialized repository; requirements available.

**Exit criteria:**

- `AGENTS.md` constitution exists and is binding.
- OpenCode config validated against the official v2.5.0 schema.
- Canonical documentation index exists.
- Phase Gates, Quality Gates, Regression Guard and the checklist system exist.
- ADR system (README, TEMPLATE, initial real ADRs) exists.
- Templates (ADR / feature / phase-gate / audit) exist.
- Project skills, agents and commands exist.
- `PROJECT_STATUS.md`, `README.md`, `ROADMAP.md` exist.
- Development docs exist (AI env, OpenCode, security tooling, skills catalog).
- Checklist automation validates that the master list and its status manifest are
  consistent, and generates the status matrix.
- CI documentation checks run.

**Required evidence:**

- File paths for every deliverable (see `PROJECT_STATUS.md`).
- `node scripts/checklist/generate-status.mjs --check` output (consistency OK).
- JSON validity of `opencode.jsonc` (parsed without error).
- The CI workflow file and a local run of its checks.

**Result:** `PASS` — see "Phase 0 Gate Report" at the end of this document.

---

## Phase 1 Gate — Core foundation

**Entry criteria:** Phase 0 `PASS`.

**Exit criteria:**

- Solution/projects initialized; build succeeds.
- PostgreSQL runs locally; first migration applies cleanly on a real instance.
- Authentication configured with secure defaults; server-side authorization.
- Design system (tokens, light/dark/system) exists.
- i18n architecture (EN + TR) in place; no hardcoded UI strings.
- CI build/test gates green.

**Required evidence:** build log, migration output, auth test names, CI run,
theme/i18n screenshots.

**Result:** pending.

---

## Phase 2 Gate — Curriculum and learning experience

**Entry criteria:** Phase 1 `PASS`/`CONDITIONAL` (with P1 closure plan).

**Exit criteria:** curriculum data model; authoring flow; lesson pages; initial
high-quality curriculum; knowledge checks.

**Required evidence:** migration(s), content-validation script output, sample
lesson review by the Education agent.

**Result:** pending.

---

## Phase 3 Gate — Assessment and progress

**Exit criteria:** question types; answer evaluation; hints/explanations;
progress tracking; mastery estimates; dashboard; learning events.

**Required evidence:** unit tests for evaluation, screenshots, learning-event log.

**Result:** pending.

---

## Phase 4 Gate — Coding environment

**Exit criteria:** Monaco integration; real .NET compile/run; isolated execution
service; test evaluation; hidden tests; monitoring/limits.

**Required evidence:** execution-sandbox tests (isolation, limits, timeout,
no-network-by-default), proof that hidden tests are not exposed, resource-limit
measurements.

**Result:** pending.

---

## Phase 5 Gate — Projects and practical learning

**Exit criteria:** project paths, milestones, assessments, cumulative exercises,
capstone support.

**Required evidence:** sample project with acceptance criteria + automated checks.

**Result:** pending.

---

## Phase 6 Gate — AI architecture and tutor

**Exit criteria:** provider abstraction; DeepSeek provider; streaming; context
engine; RAG; global/lesson/IDE assistants; progressive hints; usage/cost and
privacy controls; AI evaluation suite.

**Required evidence:** AI eval results, prompt-injection resistance tests,
provider-failure behavior (core app keeps working), proof credentials stay
server-side.

**Result:** pending.

---

## Phase 7 Gate — Proactive learning companion

**Exit criteria:** event analysis; deterministic recommendation rules; weak-topic
detection; review/study-plan suggestions; notification preferences.

**Required evidence:** rule unit tests, evidence that recommendations derive from
real events (not invented), user controls working.

**Result:** pending.

---

## Phase 8 Gate — Spaced repetition and analytics

**Exit criteria:** documented scheduling algorithm; daily review sessions;
topic-level analytics; learning history.

**Required evidence:** scheduling tests, algorithm documentation, dashboard data.

**Result:** pending.

---

## Phase 9 Gate — Hardening and release preparation

**Exit criteria:** all tests pass; accessibility; security checks; performance;
deployment verified; backup/restore; production configuration; end-to-end flows.

**Required evidence:** full test run, a11y audit, security scan results,
performance measurements, deployment + restore drill records.

**Result:** pending.

---

## N/A or low priority

| Concept | Justification |
|---|---|
| Kubernetes orchestration | Not required for the initial product; Docker Compose is sufficient |
| Voice conversation | Not a launch dependency (future-ready only) |
| Microservices | Modular monolith is a deliberate choice (ADR-0001) |

## Rule

- Not every checklist item is marked in every phase; only items in scope.
- `N/A` items cannot be left without justification.
- `FAIL` → do not proceed to the next phase.
- `CONDITIONAL` → close open items at the start of the next phase or defer them in writing.

---

## Phase 0 Gate Report (2026-12-09)

**Result:** `PASS` (after remediation)

Phase 0 initially **FAILED** an independent audit
([`docs/audit/2026-12-09-phase0-audit.md`](../audit/2026-12-09-phase0-audit.md))
because (a) the agent permission model overrode the project's own safety rules,
(b) the checklist parser silently dropped the 10 `A11Y` items, and (c) agent
`color` values violated the schema. All were remediated and independently
re-verified from the running tool.

**Verification evidence (executed 2026-12-09 on the working tree):**

| Check | Command | Result |
|---|---|---|
| Checklist parser test | `node scripts/checklist/verify.mjs` | OK — 187 items, 16 domains (incl. A11Y), all IDs unique |
| Checklist consistency | `node scripts/checklist/generate-status.mjs --check` | OK — 187 items, 16 domains |
| OpenCode config/frontmatter | `node scripts/opencode/validate-config.mjs` | OK — agents=9, commands=5, permissions=55, policies=9 |
| Effective permissions (runtime) | `opencode debug agents` | all agents: `rm`/`docker`/force-push → `ask`; `.env` → `ask`; `secrets/` → policy `deny`; build/test → `allow` |
| Policies loaded | `opencode debug config` | 9 `tool.use` hard-deny statements present |
| Relative link check | `node scripts/docs/check-links.mjs` | OK — 53 Markdown files, 0 broken links |
| OpenCode version | `opencode --version` | v2.5.0 |

**Deliverables:** all 15 `GOV` checklist items are `Implemented`
(see `APPLICABLE-CHECKLIST.md`); the other domains are `Open`/deferred to their
phases by design.

**Open P0 (Phase 0 scope):** none.
**Open P0 (product, out of Phase 0 scope):** 74 items, all scheduled to their
phases; none block Phase 0.

**Open P1:** none within Phase 0 scope.

**Known limitations:** no MCP servers enabled (Phase 1); CI runs documentation and
config checks until code exists; runtime permission merging was verified with
`opencode debug agents` (the API path), not by executing a model tool-call.

**B-08 (separate, still open):** the local repository has **no `origin` remote**,
and the provided URL `https://github.com/Fastrree/CodePilot-Academy` returned
**404** to an unauthenticated request. This remediation does not resolve it and it
does not affect Phase 0 governance; it must be confirmed by the owner (correct
URL / access) before any push. See `PROJECT_STATUS.md`.

**Condition to start Phase 1:** met — Phase 0 is `PASS`.
