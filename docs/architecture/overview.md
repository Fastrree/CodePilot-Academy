# Architecture Overview

**Last updated:** 2026-12-10
**Related:** ADR-0001 (modular monolith), ADR-0002 (stack), ADR-0006 (solution
layout), `docs/engineering/QUALITY-GATES.md`

## Solution layout (Phase 1)

```text
CodePilot.sln
├── src/
│   ├── CodePilot.Api         ASP.NET Core Web API — composition root (net10.0)
│   ├── CodePilot.AI          AI module seam (class library)
│   ├── CodePilot.Execution   isolated code-execution seam (class library)
│   ├── CodePilot.Database    data-access module (EF Core; class library)
│   ├── CodePilot.Identity    identity/auth module seam (class library)
│   └── CodePilot.Web         React + TypeScript + Vite frontend
└── tests/
    └── CodePilot.Api.Tests   xUnit integration tests (WebApplicationFactory)
```

The class libraries are **modules**: they exist so module boundaries are visible
in the solution graph (ADR-0001). They hold a stable `Name` constant until their
milestone (AI: Phase 6; Execution: Phase 4; Database: Phase 1; Identity:
Phase 1 / Milestone 3).

## Dependency direction

```text
CodePilot.Api  ──▶  CodePilot.AI
               ──▶  CodePilot.Database
               ──▶  CodePilot.Execution
               ──▶  CodePilot.Identity

CodePilot.Database  ──▶  CodePilot.Identity   (DbContext hosts the Identity stores)
```

`CodePilot.Api` is the composition root. Modules never reference the API. The only
module-to-module reference is `CodePilot.Database → CodePilot.Identity`: the EF
Core `DbContext` (in Database) hosts the Identity stores and therefore needs the
Identity user type. `CodePilot.Identity` must **never** reference
`CodePilot.Database` (that would be a cycle). This is enforced by
`scripts/architecture/check-dependencies.mjs`.

## Runtime

- The API exposes `GET /health` (JSON: status, service, loaded modules, UTC) and
  `GET /healthz` (health-checks middleware, plain-text `Healthy`).
- CORS allowed origins are read from configuration (`Cors:AllowedOrigins`); the
  development default is the Vite dev origin (`http://localhost:5173`).
- Default local HTTP endpoint: `http://localhost:5080`.
- Versioned API surface under `/api/v1` (Minimal APIs, typed results); OpenAPI at
  `/openapi/v1.json`. Errors are RFC 9457 ProblemDetails; requests carry an
  `X-Correlation-ID`; responses are localized (en/tr). Details: [`api.md`](api.md).

## Database

- PostgreSQL via Npgsql; `CodePilotDbContext` lives in the `CodePilot.Database`
  module; `CodePilot.Api` is the composition root and registers it.
- The connection string comes only from configuration/environment
  (`ConnectionStrings__CodePilot`); it is never committed, and the app fails fast
  if it is missing.
- Migrations live in `src/CodePilot.Database/Migrations` and are applied as a
  controlled step (`dotnet ef database update`); there is **no** automatic
  migration at startup. Details: ADR-0007, `docs/operations/local-development.md`.
- Health: `GET /health` is liveness (no database); `GET /healthz` is readiness and
  includes the database check (returns `503` when the database is unavailable).
- Local database: `docker compose up -d db` (PostgreSQL, bound to `127.0.0.1`).
- Identity: ASP.NET Core Identity (Guid keys) is stored in the same `CodePilotDbContext`
  (`IdentityDbContext<ApplicationUser, IdentityRole<Guid>, Guid>`); the three roles are
  seeded by the `AddIdentitySchema` migration. See [`identity.md`](identity.md).

## Frontend

- `src/CodePilot.Web` is a React + TypeScript + Vite application (strict TS).
- It renders a branded start screen and shows the API status by calling
  `/health` at `VITE_API_BASE_URL` (default `http://localhost:5080`).
- Brand tokens (navy `#101827`, blue `#3987F6`, accent `#8CC8FF`, light
  `#F7F9FC`) live in `src/styles/global.css`; light/dark follow the system
  preference. i18n is not yet wired (hardcoded English strings are temporary).

## Build and test

| Layer | Build | Test |
|---|---|---|
| Backend | `dotnet build CodePilot.sln -c Release` | `dotnet test CodePilot.sln -c Release` |
| Frontend | `npm --prefix src/CodePilot.Web run build` | `npm --prefix src/CodePilot.Web run test` |

## Not yet present (later milestones)

PostgreSQL/EF Core, migrations, authentication, the design system, i18n, OpenAPI,
the AI provider abstraction, and the execution sandbox.
