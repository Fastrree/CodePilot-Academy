# Skills Catalog

**Last updated:** 2026-12-09
**Location:** `.opencode/skills/`
**Inventory:** [`../engineering/SKILLS.md`](../engineering/SKILLS.md)

Each project skill should include: purpose, when to use, required inputs, a
step-by-step workflow, project conventions, a quality checklist, common mistakes,
verification steps, and security considerations (where applicable).

Skills are advertised to the model by ID + name + description and are loaded on
demand. They are **not** all injected into every conversation.

---

## Core skills (installed)

| Skill ID | Purpose | Load when | Typical inputs |
|---|---|---|---|
| `architecture` | Architecture decisions, module boundaries, Clean Architecture layer rules, trade-offs, ADRs | Adding a module, crossing layer boundaries, introducing a cross-cutting concern, or reviewing architecture | Problem statement, constraints, current module map |
| `dotnet-engineering` | C#/.NET 10 backend: ASP.NET Core Web API, EF Core usage, DI, logging, error handling, performance, API versioning | Any backend C# change | Endpoint/service/requirement, existing code |
| `react-frontend` | React + TS components, state/data fetching, forms/validation, a11y, theming, i18n, Monaco | Any client-side UI change | Component/feature spec, design tokens |
| `database-design` | PostgreSQL schema, normalization, EF Core migrations, indexes, query optimization, transactions, auditability, pgvector path | Any data-model, migration, or query-performance change | Entity/relationship description, query patterns |
| `security-review` | OWASP Top 10, authn/authz, user-data isolation, secrets, prompt injection, execution-sandbox surface | Before merging security-relevant changes, or when threat-modeling | Change/diff, data-flow context |
| `testing-qa` | Unit/integration/E2E strategy, test doubles, API/authz tests, sandbox & AI tests, content validation, regression coverage | Whenever code changes without tests, or before merge | Changed behavior, acceptance criteria |

## Planned skills (added with their feature)

Added under controlled review — do not install in advance. Each addition records
source, commit, license, and a prompt-injection scan.

| Skill ID | Added when | Why |
|---|---|---|
| `ai-engineering` | Phase 6 | Provider abstraction, RAG, context engine, tool authorization, eval |
| `secure-code-execution` | Phase 4 | Sandbox isolation, limits, threat surface |
| `educational-content` | Phase 2 | Curriculum authoring and review |
| `ai-tutor-pedagogy` | Phase 6–7 | Tutor behavior and proactive coaching |
| `ui-ux-design` | Phase 1 | Design system and visual identity |
| `devops-release` | Phase 1/9 | CI/CD, deployment, environment management |
| `code-review` | First reviewable PR | Review methodology and checklists |
| `documentation` | As needed | Technical writing standards |

## Global skills

The global OpenCode environment also exposes many general skills (e.g., `opencode`,
`impeccable`, security/audit tensets). Use them when relevant, but prefer the
project skills above for CodePilot-specific work. Avoid duplicate/generic skills.

## Adding a skill

1. Confirm a real, recurring task lacks an existing skill (avoid duplication).
2. Create `.opencode/skills/<id>/SKILL.md` with clear `name` and `description`.
3. Include all required sections; keep it specific and actionable.
4. If from an external source: record source + pinned commit + license, and scan
   the body/scripts for prompt-injection and exfiltration.
5. Update [`../engineering/SKILLS.md`](../engineering/SKILLS.md) and this catalog.
