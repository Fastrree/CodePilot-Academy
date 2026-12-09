# Project Status

> **Resumable status file.** Read this first after any context limit or
> interruption. Keep it accurate: never mark work complete without evidence
> (`AGENTS.md` §3).

- **Product:** CodePilot Academy
- **Repository:** `codepilot-academy`
- **Current phase:** Phase 1 — Core foundation
- **Current milestone:** **M3.2 — Identity foundation and database schema — DONE**
- **Last updated:** 2026-12-10

---

## Milestone 3 — Authentication & API Foundations (in progress)

| Step | Scope | Status |
|---|---|---|
| M3.1 | `CodePilot.Identity` module skeleton + dependency-direction check | Done |
| M3.2 | ASP.NET Core Identity foundation and database schema | Done |
| M3.3+ | API foundation, endpoints, authorization, hardening, docs | Not started (awaiting approval) |

### M3.2 deliverables

| Deliverable | Evidence |
|---|---|
| `ApplicationUser : IdentityUser<Guid>` | `src/CodePilot.Identity/ApplicationUser.cs` |
| Role names (`learner`, `content-editor`, `administrator`) | `src/CodePilot.Identity/RoleNames.cs` |
| Single `CodePilotDbContext` (`IdentityDbContext<ApplicationUser, IdentityRole<Guid>, Guid>`) | `src/CodePilot.Database/CodePilotDbContext.cs` |
| Identity entity mappings/constraints | `src/CodePilot.Database/Configurations/ApplicationUserConfiguration.cs` |
| Deterministic, idempotent role seed (no users) | `src/CodePilot.Database/Configurations/IdentityRoleConfiguration.cs` |
| `AddIdentitySchema` migration | `src/CodePilot.Database/Migrations/20261209220809_AddIdentitySchema.cs` |
| Schema + migration documentation | `docs/architecture/identity.md` |
| Architecture check wired into CI | `.github/workflows/docs-check.yml` |

### Verified commands (real results)

| Command | Result |
|---|---|
| `dotnet build CodePilot.sln -c Release` | 0 warnings, 0 errors |
| `dotnet ef migrations has-pending-model-changes --project src/CodePilot.Database` | no drift |
| Isolated PostgreSQL 18: `dotnet ef database update` on a **clean** DB | applied `InitialCreate` + `AddIdentitySchema` |
| Clean DB inspection | 7 `AspNet*` tables + `schema_info`; roles seeded; `schema_info` intact |
| `dotnet test CodePilot.sln -c Release` (no DB) | 2 passed, 2 skipped |
| `dotnet test CodePilot.sln -c Release` (clean DB) | 4 passed, 0 skipped |
| `node scripts/architecture/check-dependencies.mjs` | OK — no cycles |

## How to resume

1. Read `AGENTS.md`, then `docs/README.md`.
2. Read `docs/architecture/identity.md` and `docs/operations/local-development.md`.
3. Build and test:
   `dotnet build CodePilot.sln -c Release`, `dotnet test CodePilot.sln -c Release`,
   plus the repo checks:
   `node scripts/checklist/verify.mjs`,
   `node scripts/checklist/generate-status.mjs --check`,
   `node scripts/opencode/validate-config.mjs`,
   `node scripts/docs/check-links.mjs`,
   `node scripts/architecture/check-dependencies.mjs`.

## Open items / known limitations

- **Deferred by decision:** JWT/refresh tokens, real SMTP, MFA, OAuth, and
  login/register frontend screens are out of scope for M3.
- **Auth endpoints/services not yet implemented** (M3.3+); Identity tables exist but
  no application uses them yet. No user accounts are seeded.
- **`CodePilot.Docs` (open decision):** documentation stays as Markdown under `docs/`
  (ADR-0006).
- **No auto-migrate** at startup (ADR-0007); migrations are a controlled step.
- **Local env note:** a stale `MSBuildSDKsPath` on this machine breaks `.NET` builds;
  clear it (`Remove-Item Env:MSBuildSDKsPath`). CI is unaffected.

## Next step

Await owner approval to begin **M3.3 — API foundation (ProblemDetails, validation,
endpoint conventions)**. Do not start without explicit approval.
