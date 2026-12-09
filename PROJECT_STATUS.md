# Project Status

> **Resumable status file.** Read this first after any context limit or
> interruption. Keep it accurate: never mark work complete without evidence
> (`AGENTS.md` §3).

- **Product:** CodePilot Academy
- **Repository:** `codepilot-academy`
- **Current phase:** Phase 1 — Core foundation
- **Current milestone:** **M3.4 — Cookie authentication and core Identity endpoints — DONE**
- **Last updated:** 2026-12-10

---

## Milestone 3 — Authentication & API Foundations (in progress)

| Step | Scope | Status |
|---|---|---|
| M3.1 | `CodePilot.Identity` module skeleton + dependency-direction check | Done |
| M3.2 | ASP.NET Core Identity foundation and database schema | Done |
| M3.3 | API foundations (versioning, errors, validation, correlation, localization, OpenAPI) | Done |
| M3.4 | Cookie authentication and core Identity endpoints (register/login/logout/me, CSRF) | Done |
| M3.5+ | Password reset, email verification, authorization policy, hardening | Not started (awaiting approval) |

### M3.4 deliverables

| Deliverable | Evidence |
|---|---|
| Identity services + explicit cookie + antiforgery | `src/CodePilot.Api/Identity/ApiIdentityExtensions.cs` |
| Identity policy options (password/lockout) | `src/CodePilot.Identity/IdentityModuleServiceCollectionExtensions.cs` |
| Endpoints: register/login/logout/me/antiforgery | `src/CodePilot.Api/Endpoints/AuthEndpoints.cs` |
| CSRF filter | `src/CodePilot.Api/Validation/AntiforgeryValidationFilter.cs` |
| Per-IP rate limiting | `src/CodePilot.Api/RateLimiting/RateLimitingExtensions.cs` |
| Auth architecture + ADR | `docs/architecture/authentication.md`, `ADR-0008` |
| Threat model update | `docs/security/threat-model.md` |

### Verified commands (real results)

| Command | Result |
|---|---|
| `dotnet build CodePilot.sln -c Release` | 0 warnings, 0 errors |
| `dotnet test CodePilot.sln -c Release` (isolated PostgreSQL) | **36 passed, 0 skipped** |
| `dotnet test CodePilot.sln -c Release` (no DB) | 18 passed, 18 skipped |
| `node scripts/architecture/check-dependencies.mjs` | OK — no cycles |

## How to resume

1. Read `AGENTS.md`, then `docs/README.md`.
2. Read `docs/architecture/authentication.md`, `identity.md`, `api.md`,
   `docs/operations/local-development.md`.
3. Build/test and run the repo checks (`scripts/checklist`, `scripts/opencode`,
   `scripts/docs`, `scripts/architecture`).

## Open items / known limitations

- **Deferred by decision:** JWT/refresh tokens, password reset, email verification,
  SMTP, MFA, OAuth, frontend auth screens, and the full authorization policy framework
  (M3.7).
- **Authorization:** `/me` and logout require authentication; the **global deny-by-default
  fallback policy** for all future endpoints is implemented in M3.7.
- **Production cookie/CSRF requires HTTPS** (`Secure` cookies). Verified locally over
  HTTP with scheme-following cookie policy; **deployment-time HTTPS must be confirmed**.
- **Email is unconfirmed** (`SignIn.RequireConfirmedEmail = false`); M3.5 will require a
  confirmed email and add verification.
- **Test infrastructure note:** the database test suite is serialized
  (`xunit.runner.json`) because the throwaway local PostgreSQL was overwhelmed by
  parallel hosts; CI uses a managed service container.
- **`CodePilot.Docs` (open decision)** — docs remain Markdown under `docs/` (ADR-0006).
- **Local env note:** a stale `MSBuildSDKsPath` breaks `.NET` builds locally; clear it
  (`Remove-Item Env:MSBuildSDKsPath`).

## Next step

Await owner approval to begin **M3.5 — email verification and password reset** (or the
next approved step). Do not start without explicit approval.
