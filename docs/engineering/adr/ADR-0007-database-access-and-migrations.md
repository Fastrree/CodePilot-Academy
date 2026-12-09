# ADR-0007 — Database access, connection strings and migration policy

**Date:** 2026-12-10
**Status:** Accepted
**Deciders:** Engineering + Security
**Related:** ADR-0001 (modular monolith), ADR-0002 (stack), ADR-0006 (solution layout);
`docs/operations/local-development.md`

## Context

Milestone 2 introduces the database foundation. Three concerns must be settled:
where the DbContext and migrations live, how the connection string (a secret) is
supplied, and how migrations reach an environment without becoming an uncontrolled
production change. The migration must also be verifiable (CI) and must not expose
PostgreSQL unnecessarily.

## Decision

1. **Provider:** PostgreSQL via Npgsql
   (`Npgsql.EntityFrameworkCore.PostgreSQL` 10.0.4, EF Core 10.0.16).
2. **Location:** `CodePilotDbContext` and migrations live in the
   `CodePilot.Database` module. `CodePilot.Api` is the composition root and
   registers the context (ADR-0001/ADR-0006).
3. **Connection string from configuration only.** The API reads
   `ConnectionStrings:CodePilot` (environment variable
   `ConnectionStrings__CodePilot`). It is **never committed**; the API **fails
   fast** if it is missing.
4. **Migrations are explicit.** They live in `src/CodePilot.Database/Migrations`
   and are generated/applied with `dotnet ef` (pinned via
   `.config/dotnet-tools.json`). A design-time factory lets `dotnet ef` build the
   model **without a live database**.
5. **No automatic migration at startup.** Migrations are a controlled deploy step
   (`dotnet ef database update`). This prevents uncontrolled schema changes in
   production.
6. **Local development** uses Docker Compose with the database port bound to
   `127.0.0.1` only; the password comes from a git-ignored `.env` (an
   `.env.example` with placeholders is committed).
7. **Least privilege (evaluation):** production should use a separate
   migration/owner role (DDL, deploy step only) and a restricted runtime role
   (DML). The application must not run as a superuser.

## Alternatives

| Alternative | Why rejected |
|---|---|
| Auto-migrate on startup | Uncontrolled production schema changes; no review/deploy gate |
| Connection string in `appsettings*.json` | Secret in source control |
| Separate migrations assembly/project | Extra structure with no benefit at this size |
| Service-per-database / RLS now | Premature; single-schema dev is sufficient (ADR-0001) |
| `Trust` auth for local dev | Would remove the password discipline we want to keep |

## Consequences

- (+) Secrets stay out of git; environments differ via environment variables.
- (+) Migrations are reviewable, CI-checked, and controlled at deploy time.
- (+) The database health check surfaces connectivity problems as readiness.
- (−) Running locally requires setting an environment variable (documented).
- (−) Least privilege requires a second role in production (documented, not yet
  provisioned).
- Reversal cost: low.

## Verification

- `dotnet ef migrations has-pending-model-changes --project src/CodePilot.Database`
  → no drift.
- Integration tests: migration applies and `schema_info` is queryable;
  `/healthz` is `Healthy` with a database and `Unhealthy`/`503` without one.
- CI runs the tests against a PostgreSQL service container.

## Review

Engineering + Security, at the Phase 1 gate.
