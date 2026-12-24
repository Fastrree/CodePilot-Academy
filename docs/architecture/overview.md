# Architecture Overview

**Last updated:** 2026-12-25
**Related:** ADR-0001 (modular monolith), ADR-0002 (stack), ADR-0006 (solution
layout), ADR-0012 (learning experience), `docs/engineering/QUALITY-GATES.md`

## Solution layout (Phase 1)

```text
CodePilot.sln
├── src/
│   ├── CodePilot.Api         ASP.NET Core Web API — composition root (net10.0)
│   ├── CodePilot.AI          AI module seam (class library)
│   ├── CodePilot.Execution   isolated code-execution seam (class library)
│   ├── CodePilot.Database    data-access module (EF Core; class library)
│   ├── CodePilot.Identity    identity/auth module seam (class library)
│   ├── CodePilot.Learning    curriculum, progress and static exercise checks
│   └── CodePilot.Web         React + TypeScript + Vite frontend
└── tests/
    └── CodePilot.Api.Tests   xUnit integration tests (WebApplicationFactory)
```

The class libraries are **modules**: they exist so module boundaries are visible
in the solution graph (ADR-0001). They hold a stable `Name` constant until their
milestone (AI: Phase 6; Execution: Phase 4; Database/Identity/Learning: Phase 1
and the first learner slice).

## Dependency direction

```text
CodePilot.Api  ──▶  CodePilot.AI
               ──▶  CodePilot.Database
               ──▶  CodePilot.Execution
               ──▶  CodePilot.Identity
               ──▶  CodePilot.Learning

CodePilot.Database  ──▶  CodePilot.Identity   (DbContext hosts the Identity stores)
CodePilot.Learning  ──▶  CodePilot.Database   (progress persistence)
                    ──▶  CodePilot.Identity   (IUserContext)
```

`CodePilot.Api` is the composition root. Modules never reference the API.
`CodePilot.Identity` must **never** reference `CodePilot.Database` (that would be
a cycle), and `CodePilot.Database` does not reference `CodePilot.Learning`
(`LessonProgress` is a database entity; the Learning module owns use cases and
content). This is enforced by `scripts/architecture/check-dependencies.mjs`.

## Runtime

- The API exposes `GET /health` (JSON: status, service, loaded modules — AI,
  Database, Execution, Identity, Learning — and UTC) and `GET /healthz`
  (health-checks middleware, plain-text `Healthy`).
- CORS allowed origins are read from configuration (`Cors:AllowedOrigins`); the
  development default is the Vite dev origin (`http://localhost:5173`).
- Default local HTTP endpoint: `http://localhost:5080`.
- Versioned API surface under `/api/v1` (Minimal APIs, typed results); OpenAPI at
  `/openapi/v1.json`. Errors are RFC 9457 ProblemDetails; requests carry an
  `X-Correlation-ID`; responses are localized (en/tr). Details: [`api.md`](api.md).
- Learning endpoints under `/api/v1/learning` are learner-only and documented in
  [`learning.md`](learning.md).

## Database

- PostgreSQL via Npgsql; `CodePilotDbContext` lives in the `CodePilot.Database`
  module; `CodePilot.Api` is the composition root and registers it.
- The connection string comes only from configuration/environment
  (`ConnectionStrings__CodePilot`); it is never committed, and the app fails fast
  if it is missing.
- Migrations live in `src/CodePilot.Database/Migrations` and are applied as a
  controlled step (`dotnet ef database update`); there is **no** automatic
  migration at startup. Details: ADR-0007, `docs/operations/local-development.md`.
- Tables: `schema_info`, ASP.NET Core Identity tables + roles seed,
  `DataProtectionKeys`, and `lesson_progress` (per-user viewed/completed lesson
  state; migration `AddLessonProgress`). See [`learning.md`](learning.md).
- Health: `GET /health` is liveness (no database); `GET /healthz` is readiness and
  includes the database check (returns `503` when the database is unavailable).
- Local database: `docker compose up -d db` (PostgreSQL, bound to `127.0.0.1`).

## Frontend

- `src/CodePilot.Web` is a React + TypeScript + Vite application (strict TS).
- **Public experience:** landing page, sign in, register, email verification
  (with resend), forgot/reset password.
- **Learner experience:** authenticated shell (skip link, static responsive
  header/nav, theme and language controls, account menu), dashboard, learning
  path, lesson pages with static exercises, profile/sign-out. A dependency-free
  History API router handles `/`, `/login`, `/register`, `/verify-email`,
  `/forgot-password`, `/reset-password`, `/app`, `/app/learn`,
  `/app/learn/:slug`, `/app/profile` and not-found.
- **API client:** `src/api/client.ts` sends cookie credentials and
  `Accept-Language`, obtains/retries the antiforgery token for mutations, maps
  RFC 9457 errors and emits a session-expired event on 401. `AuthProvider`
  derives identity only from `/api/v1/auth/me`; no tokens/credentials are stored
  in browser storage.
- **Design system + i18n:** brand tokens/theming and the component library
  (ADR-0011); all UI text goes through i18next (EN + TR, namespaces `common`,
  `forms`, `errors`, `app`, `auth`, `learning`). Lesson content is localized by
  the backend (`Accept-Language`). Details: [`learning.md`](learning.md).

## Build and test

| Layer | Build | Test |
|---|---|---|
| Backend | `dotnet build CodePilot.sln -c Release` | `dotnet test CodePilot.sln -c Release` |
| Frontend | `npm --prefix src/CodePilot.Web run build` | `npm --prefix src/CodePilot.Web run test` |

## Not yet present (later milestones)

AI provider implementation/tutor, isolated C# execution sandbox (exercises are
static checks only), content authoring/CMS workflow, mastery estimation, spaced
repetition, and production deployment hardening.
