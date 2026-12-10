# Project Status

> **Resumable status file.** Read this first after any context limit or
> interruption. Keep it accurate: never mark work complete without evidence
> (`AGENTS.md` §3).

- **Product:** CodePilot Academy
- **Repository:** `codepilot-academy`
- **Current phase:** Phase 1 — Core foundation
- **Current milestone:** **M3.7 — Authorization policy framework & default-deny — DONE**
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
| M3.7 | Authorization policy framework + default-deny | Done |
| M3.8 | Design system (brand tokens, light/dark/system) | Not started (awaiting approval) |

### M3.7 — Authorization architecture

- **Deny-by-default:** `DefaultPolicy` and `FallbackPolicy` are both `RequireAuthenticatedUser`
  (`src/CodePilot.Api/Authorization/AuthorizationPolicies.cs`). Any endpoint without
  explicit metadata requires an authenticated user.
- **Central policies:** `AuthenticatedUser`, `LearnerAccess`, `ContentEditorAccess`,
  `AdministratorAccess` — a single name → role mapping. **No implicit role inheritance**
  (roles are additive). Endpoints reference constants, never raw role strings.
- **Explicit access on every existing endpoint:** `.AllowAnonymous()` on the operational and
  pre-auth endpoints (inventory in `docs/architecture/authorization.md`); the
  `AuthenticatedUser` policy on `/me`, `/logout`, and `/openapi/v1.json` (non-Development).
- **`IUserContext`:** HTTP-agnostic seam (`CodePilot.Identity`) with an HTTP implementation
  (`CodePilot.Api/Identity/HttpUserContext.cs`) that derives identity **only** from the
  validated `ClaimsPrincipal`.
- **Routing contract preserved:** an anonymous catch-all keeps unmatched routes at `404`
  (default-deny does not turn `404` into `401`).
- **Test-only probes:** `/api/v1/__test/authz/*`, gated by `Api:EnableTestEndpoints`
  (default `false`), excluded from OpenAPI — used to prove the policy matrix over real HTTP.
- **Decisions recorded:** ADR-0010; architecture in `docs/architecture/authorization.md`;
  threat-model §4e.

### Verified commands (real results)

| Command | Result |
|---|---|
| `dotnet build CodePilot.sln -c Release` | 0 warnings, 0 errors |
| `dotnet ef migrations has-pending-model-changes` | no drift (no schema change in M3.7) |
| `dotnet test CodePilot.sln -c Release` (isolated PostgreSQL) | **92 passed, 0 skipped** |
| `dotnet test` (no database) | 46 passed / 46 skipped |
| `node scripts/architecture/check-dependencies.mjs` | no cycles; module boundaries respected |
| `node scripts/checklist/generate-status.mjs` | 39 Implemented / 13 Partial / 135 Open (187) |
| `node scripts/docs/check-links.mjs` | 65 Markdown files, 0 broken links |
| `node scripts/opencode/validate-config.mjs` | agents=9, commands=5, permissions=55, policies=9 |

> CI results for the pushed commit are reported in the milestone report.

## How to resume

1. Read `AGENTS.md`, then `docs/README.md`.
2. Read `docs/architecture/authorization.md`, `authentication.md`, `identity.md`, `api.md`,
   `docs/security/threat-model.md`, ADR-0010, `docs/operations/local-development.md`.
3. Build/test and run the repo checks.

## Open items / known limitations

- **Ownership authorization is N/A for now** — no user-owned domain resource exists yet;
  `/me` is user-scoped and identity is claim-derived. Future resource endpoints must add an
  explicit ownership check (role membership alone is not sufficient) — see
  `docs/architecture/authorization.md` §7 (`CP-AUTH-007` is `Partial`).
- **Production email delivery** is not implemented (fail-safe sender); requires an approved
  provider and deployment verification — **not production-ready**.
- **Deployment-dependent (not verified here):** HTTPS (Secure cookies), database availability
  for Data Protection keys, trusted-proxy configuration for rate-limit IPs, and real email
  delivery. Must be confirmed at deployment.
- **Data Protection keys** are stored in PostgreSQL; do not delete the `DataProtectionKeys`
  rows casually (invalidates live sessions/tokens).
- **Deferred by decision:** JWT/refresh tokens, MFA, OAuth, frontend auth screens, and
  tenant/resource-based authorization.
- **Test-only probes** (`Api:EnableTestEndpoints`) must never be enabled in production.
- **Test infrastructure:** local DB suite serialized; the throwaway PostgreSQL must be
  started in the same command as the tests (its process ends with the parent shell).
- **Local env note:** a stale `MSBuildSDKsPath` breaks `.NET` builds locally.

## Next step

Await owner approval to begin **M3.8 — design system (brand tokens, light/dark/system)**.
Do not start without explicit approval.
