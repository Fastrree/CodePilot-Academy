# Skills Inventory

**Last updated:** 2026-12-09
**Location:** `.opencode/skills/`

This is the inventory of skills available to the development agents. The global
OpenCode environment also exposes additional general skills that are discoverable
on demand; the skills below are **project-specific** and live in this repository.
(No fixed count of global skills is stated here, because it changes independently
of this repository.)

For the full catalog (purpose, when to load, required inputs), see
[`../development/SKILLS_CATALOG.md`](../development/SKILLS_CATALOG.md).

---

## Core project skills (Phase 0)

| Skill ID | Purpose | Primary agent(s) |
|---|---|---|
| `architecture` | Architecture decisions, trade-offs, module boundaries, ADRs | Architect, Lead |
| `dotnet-engineering` | C#/.NET, ASP.NET Core, EF Core, DI, logging, performance | Backend |
| `react-frontend` | React/TS, components, state/data, a11y, theming, i18n | Frontend |
| `database-design` | PostgreSQL schema, migrations, indexes, query optimization | Database |
| `security-review` | OWASP, authn/authz, isolation, secrets, sandbox, prompt-injection | Security |
| `testing-qa` | Test strategy, unit/integration/E2E, sandbox & AI tests | QA |

## Planned skills (added when the relevant module is built)

These are intentionally **not** installed yet — avoid loading unnecessary
expertise. They are added under controlled review when their feature begins.

| Skill ID | Added when |
|---|---|
| `ai-engineering` | Phase 6 (AI provider abstraction, RAG, context engine) |
| `secure-code-execution` | Phase 4 (execution sandbox) |
| `educational-content` | Phase 2 (curriculum authoring) |
| `ai-tutor-pedagogy` | Phase 6/7 (tutor + proactive companion) |
| `ui-ux-design` | Phase 1 (design system) |
| `devops-release` | Phase 1/9 (CI/CD, deployment) |
| `code-review` | First reviewable PR |
| `documentation` | As needed |

---

## Sources and licenses

| Source | License | Skills |
|---|---|---|
| CodePilot Academy (original) | Project-internal | the six core skills above |

Skills added from external sources in the future must record: source repository,
pinned commit, license, and a prompt-injection scan (`SKILLS_CATALOG.md`).

## Security review of skills

Before any external skill is added, its body and any scripts are scanned for
prompt-injection, exfiltration, and credential-collection patterns. Scripts are
read before they are ever executed. No skill downloads files from the network
without an explicit user instruction.

## Usage rules

1. Start an audit with `architecture` + context building.
2. Before new code: plan, then `testing-qa` (test-first where practical).
3. After changes: `security-review` + the `review` command.
4. On a suspected finding: verify it (`fp-check` when available) before reporting.
5. UI verification: `react-frontend` + `testing-qa`.
6. Keep skill bodies current: a skill that no longer matches the codebase is a bug.
