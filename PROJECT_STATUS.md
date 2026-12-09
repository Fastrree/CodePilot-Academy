# Project Status

> **Resumable status file.** Read this first after any context limit or
> interruption. Keep it accurate: never mark work complete without evidence
> (`AGENTS.md` §3).

- **Product:** CodePilot Academy
- **Repository:** `codepilot-academy`
- **Current phase:** Phase 1 — Core foundation
- **Current milestone:** **M3.5 — Email verification and password reset — DONE**
- **Last updated:** 2026-12-10

---

## Milestone 3 — Authentication & API Foundations (in progress)

| Step | Scope | Status |
|---|---|---|
| M3.1 | `CodePilot.Identity` module skeleton | Done |
| M3.2 | Identity foundation and database schema | Done |
| M3.3 | API foundations | Done |
| M3.4 | Cookie authentication and core Identity endpoints | Done |
| M3.5 | Email verification and password reset | Done |
| M3.6+ | Authorization policy framework, hardening | Not started (awaiting approval) |

### M3.5 deliverables

| Deliverable | Evidence |
|---|---|
| Email-sender abstraction (dev log + prod fail-safe) | `src/CodePilot.Identity/IEmailSender.cs`, `DevelopmentEmailSender.cs`, `UnconfiguredEmailSender.cs` |
| Email verification + resend endpoints | `src/CodePilot.Api/Endpoints/AuthEndpoints.cs` |
| Forgot + reset password endpoints | `src/CodePilot.Api/Endpoints/AuthEndpoints.cs` |
| Confirmed-email policy (`RequireConfirmedEmail=true`) + session revocation | `src/CodePilot.Identity/IdentityModuleServiceCollectionExtensions.cs`, `src/CodePilot.Api/Identity/ApiIdentityExtensions.cs` |
| Rate limiting for new endpoints | `src/CodePilot.Api/RateLimiting/RateLimitingExtensions.cs` |
| Localized messages (en/tr) | `src/CodePilot.Api/Localization/SharedResource*.resx` |
| Documentation + ADR | `docs/architecture/authentication.md`, `ADR-0008`, `docs/security/threat-model.md` |

### Verified commands (real results)

| Command | Result |
|---|---|
| `dotnet build CodePilot.sln -c Release` | 0 warnings, 0 errors |
| `dotnet test CodePilot.sln -c Release` (isolated PostgreSQL) | **55 passed, 0 skipped** |
| `dotnet test CodePilot.sln -c Release` (no DB) | 22 passed, 33 skipped |
| `node scripts/architecture/check-dependencies.mjs` | OK — no cycles |

## How to resume

1. Read `AGENTS.md`, then `docs/README.md`.
2. Read `docs/architecture/authentication.md`, `identity.md`, `api.md`,
   `docs/security/threat-model.md`, `docs/operations/local-development.md`.
3. Build/test and run the repo checks (`scripts/checklist`, `scripts/opencode`,
   `scripts/docs`, `scripts/architecture`).

## Open items / known limitations

- **Email confirmation is required to sign in.** Accounts created before M3.5 are
  unverified and must confirm (via resend) before logging in.
- **No real email delivery.** Development logs the link; production uses a fail-safe
  sender that does not send. **Production email requires an approved provider
  integration and deployment verification** — not claimed production-ready.
- **Session revocation after password reset is verified by test** (security stamp
  revalidated every request). This adds one user lookup per authenticated request.
- **Deferred by decision:** JWT/refresh tokens, MFA, OAuth, frontend auth screens, and
  the global default-deny authorization policy (M3.7).
- **Production cookie/CSRF requires HTTPS** (`Secure` cookies); confirm at deployment.
- **Test infrastructure:** the local database suite is serialized (`xunit.runner.json`);
  the throwaway local PostgreSQL must be started in the same command as the tests (its
  process ends with the parent shell).
- **Local env note:** a stale `MSBuildSDKsPath` breaks `.NET` builds locally.

## Next step

Await owner approval to begin **M3.6 / M3.7** (authorization policy framework and
hardening). Do not start without explicit approval.
