# Project Status

> **Resumable status file.** Read this first after any context limit or
> interruption. Keep it accurate: never mark work complete without evidence
> (`AGENTS.md` §3).

- **Product:** CodePilot Academy
- **Repository:** `codepilot-academy`
- **Current phase:** Phase 1 — Core foundation
- **Current milestone:** **M3.6 — Authentication security hardening — DONE**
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
| M3.6 | Authentication security hardening | Done |
| M3.7 | Authorization policy framework + default-deny | Not started (awaiting approval) |

### M3.6 findings and fixes

| # | Severity | Finding | Status |
|---|---|---|---|
| F1 | **High** | Data Protection keys used the default (ephemeral/local) store → cookies/tokens invalidated across restarts/instances in production | **Fixed** — keys persisted in PostgreSQL (`DataProtectionKeys`, ADR-0009); cross-instance test |
| F2 | Info | "8s cookie lifetime" report | **Verified 8 HOURS** (`Auth:Cookie:ExpireHours=8` → `FromHours`); expiry test added; docs clarified |
| F3 | Info | `SecurityStampValidatorOptions.ValidationInterval = 0` performance cost | **Reviewed/kept** — security revocation requirement is tested; trade-off documented |
| F4 | Info | CORS credentialed behavior | **Reviewed/verified** — exact origins + credentials, no wildcard; tests added |
| F5 | Info | Rate-limit coverage | **Reviewed** — per-IP, server-observed; forgot-policy test added; trusted-proxy requirement documented |
| F6 | Info | Logging/redaction | **Reviewed** — no passwords/tokens/hashes/stamps/reset links in ordinary logs/responses |
| F7 | Deployment | HTTPS, DB availability for DP keys, trusted proxy, real email provider | **Deferred/documented** (deployment-dependent) |

### Verified commands (real results)

| Command | Result |
|---|---|
| `dotnet build CodePilot.sln -c Release` | 0 warnings, 0 errors |
| `dotnet ef migrations has-pending-model-changes` | no drift (`AddDataProtectionKeys` applied) |
| `dotnet test CodePilot.sln -c Release` (isolated PostgreSQL) | **62 passed, 0 skipped** |
| `node scripts/architecture/check-dependencies.mjs` | OK — no cycles |

## How to resume

1. Read `AGENTS.md`, then `docs/README.md`.
2. Read `docs/architecture/authentication.md`, `identity.md`, `api.md`,
   `docs/security/threat-model.md`, ADR-0009, `docs/operations/local-development.md`.
3. Build/test and run the repo checks.

## Open items / known limitations

- **Production email delivery** is not implemented (fail-safe sender); requires an
  approved provider and deployment verification — **not production-ready**.
- **Deployment-dependent (not verified here):** HTTPS (Secure cookies), database
  availability for Data Protection keys, trusted-proxy configuration for rate-limit IPs,
  and real email delivery. Must be confirmed at deployment.
- **Data Protection keys** are stored in PostgreSQL; do not delete the
  `DataProtectionKeys` rows casually (invalidates live sessions/tokens). Rotation follows
  Data Protection defaults.
- **Deferred by decision:** JWT/refresh tokens, MFA, OAuth, frontend auth screens, and the
  global default-deny authorization policy (M3.7).
- **Test infrastructure:** local DB suite serialized; the throwaway PostgreSQL must be
  started in the same command as the tests (its process ends with the parent shell).
- **Local env note:** a stale `MSBuildSDKsPath` breaks `.NET` builds locally.

## Next step

Await owner approval to begin **M3.7 — authorization policy framework and default-deny
fallback**. Do not start without explicit approval.