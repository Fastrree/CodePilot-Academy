# Project Status

> **Resumable status file.** Read this first after any context limit or
> interruption. Keep it accurate: never mark work complete without evidence
> (`AGENTS.md` §3).

- **Product:** CodePilot Academy
- **Repository:** `codepilot-academy`
- **Current phase:** Phase 1 — Core foundation
- **Current milestone:** **M3.3 — API Foundations — DONE**
- **Last updated:** 2026-12-10

---

## Milestone 3 — Authentication & API Foundations (in progress)

| Step | Scope | Status |
|---|---|---|
| M3.1 | `CodePilot.Identity` module skeleton + dependency-direction check | Done |
| M3.2 | ASP.NET Core Identity foundation and database schema | Done |
| M3.3 | API foundations (versioning, errors, validation, correlation, localization, OpenAPI) | Done |
| M3.4+ | Identity endpoints, authorization, hardening | Not started (awaiting approval) |

### M3.3 deliverables

| Deliverable | Evidence |
|---|---|
| `/api/v1` route group (Minimal APIs, typed results) | `src/CodePilot.Api/Endpoints/ApiV1Endpoints.cs` |
| Centralized errors + RFC 9457 ProblemDetails (safe 500) | `src/CodePilot.Api/ErrorHandling/GlobalExceptionHandler.cs` |
| Validation (DataAnnotations + endpoint filter; FluentValidation evaluated/deferred) | `src/CodePilot.Api/Validation/ValidationFilter.cs`, `docs/architecture/api.md` |
| OpenAPI for the versioned API | `/openapi/v1.json` (AddOpenApi/MapOpenApi) |
| Correlation id + structured logging | `src/CodePilot.Api/Middleware/CorrelationIdMiddleware.cs` |
| Localization foundation (en default, tr, safe fallback) | `Localization/SharedResource*.resx`, `docs/architecture/api.md` |
| API-to-Identity composition reference | `src/CodePilot.Api/CodePilot.Api.csproj` |
| API documentation | `docs/architecture/api.md` |

### Verified commands (real results)

| Command | Result |
|---|---|
| `dotnet build CodePilot.sln -c Release` | 0 warnings, 0 errors |
| `dotnet test CodePilot.sln -c Release` (no DB) | 15 passed, 2 skipped |
| `dotnet test CodePilot.sln -c Release` (isolated PostgreSQL) | 17 passed, 0 skipped |
| `node scripts/architecture/check-dependencies.mjs` | OK — no cycles |

## How to resume

1. Read `AGENTS.md`, then `docs/README.md`.
2. Read `docs/architecture/api.md`, `docs/architecture/identity.md`,
   `docs/operations/local-development.md`.
3. Build and test:
   `dotnet build CodePilot.sln -c Release`, `dotnet test CodePilot.sln -c Release`,
   plus repo checks (`scripts/checklist`, `scripts/opencode`, `scripts/docs`,
   `scripts/architecture`).

## Open items / known limitations

- **Deferred by decision:** Identity endpoints, JWT/refresh tokens, real SMTP, MFA,
  OAuth, and login/register frontend screens.
- **Authentication/authorization not implemented yet** (M3.4+); `/api/v1` currently
  exposes only non-sensitive `info`/`echo` endpoints.
- **Localization:** API-level (en/tr) only; frontend localization is out of scope here.
- **FluentValidation:** evaluated and deferred (DataAnnotations + filter used); revisit
  when validation rules grow complex.
- **`CodePilot.Docs` (open decision)** — docs remain Markdown under `docs/` (ADR-0006).
- **No auto-migrate** at startup (ADR-0007).
- **Local env note:** a stale `MSBuildSDKsPath` breaks `.NET` builds locally; clear it
  (`Remove-Item Env:MSBuildSDKsPath`). CI is unaffected.

## Next step

Await owner approval to begin **M3.4 — Identity endpoints (register/login/logout,
password reset, email verification) and authorization**. Do not start without explicit
approval.
