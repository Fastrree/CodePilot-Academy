# ADR-0002 — Technology stack baseline

**Date:** 2026-12-09
**Status:** Accepted
**Deciders:** Product + Engineering
**Related:** ADR-0001, ADR-0004; `docs/engineering/MASTER-CHECKLIST.md` (`CP-BE-001`, `CP-FE-001`, `CP-DB-001`)

## Context

The product needs a modern, well-supported, maintainable stack that teaches C#
and the .NET ecosystem, runs an interactive browser coding environment, stores
relational learning/assessment data, and stays reproducible across machines.

## Decision

Adopt the following baseline:

- **Frontend:** React + TypeScript + Vite; Monaco Editor; strict TypeScript; a
  mature accessible component system; explicit client-side routing, data-fetching
  and form-validation strategies.
- **Backend:** ASP.NET Core Web API on C# / **.NET 10 LTS**; DI; structured
  logging; centralized exception handling; API versioning where appropriate.
- **Database:** PostgreSQL with Entity Framework Core; **explicit migrations**;
  indexes and constraints; transactions for critical operations.
- **Infrastructure:** Docker / Docker Compose for reproducible local development
  and deployment.
- **Architecture:** modular monolith (ADR-0001).

Technology changes require a new ADR.

## Alternatives

| Alternative | Why rejected |
|---|---|
| Next.js full-stack | Single-language convenience, but weakens the C#/.NET teaching thesis and the backend separation |
| Vue/Svelte frontend | Viable, but React has the widest ecosystem for Monaco/a11y components and team availability |
| SQL Server | Strong .NET fit, but PostgreSQL chosen for cost, portability, full-text search, and pgvector path |
| Dapper/raw ADO.NET | EF Core chosen for migrations, mapping and maintainability; profiling can bypass where needed |
| .NET preview / non-LTS | LTS chosen for a product baseline; newer features documented but not mandatory |

## Consequences

- (+) Well-supported, documented stack; aligns with the teaching content.
- (+) Reproducible dev via Docker; clear frontend/backend boundary.
- (−) Two languages and two toolchains to maintain.
- (−) EF Core abstractions can hide performance issues; requires query review.
- Reversal cost: high (foundational).
- Reconsidered if: a hard cross-platform constraint or a materially better stack.

## Verification

- Not yet verified — projects are initialized in Phase 1. Evidence will be
  `CodePilot.sln`, project folders, a successful build, and a first migration.

## Review

Engineering, at the Phase 1 gate.
