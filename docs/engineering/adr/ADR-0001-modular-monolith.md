# ADR-0001 — Modular monolith with Clean Architecture

**Date:** 2026-12-09
**Status:** Accepted
**Deciders:** Product + Engineering
**Related:** ADR-0002; `docs/engineering/MASTER-CHECKLIST.md` (`CP-ARCH-002`, `CP-ARCH-003`)

## Context

CodePilot Academy is a large product (curriculum, assessment, IDE, code
execution, AI tutor, accounts, administration). It must be built and maintained
by a small team using an AI-assisted workflow, deployed simply, and kept
extensible toward new languages and learning paths. HTTP boundaries between
deployable units add operational cost (network, contracts, tracing, data
consistency, deployments) that a small team cannot absorb early.

## Decision

1. Build an **ASP.NET Core modular monolith**: one deployable API with clearly
   separated modules (Identity, Profiles, Curriculum, Lessons, Assessment,
   Coding, Execution, Progress, Review, Projects, AI Tutor, Notifications,
   Administration, Content Management).
2. Enforce **Clean Architecture** dependency direction: Domain ← Application ←
   Infrastructure ← Api. Modules communicate through interfaces and application
   services, not by reaching into each other's internals.
3. Isolate the **code-execution service** as a separate process even though the
   main application is one deployable unit (see ADR-0004).
4. Only split into microservices on demonstrated need (scale, isolation, or team
   boundary), recorded in a new ADR.

## Alternatives

| Alternative | Why rejected |
|---|---|
| Microservices from the start | Operational/tracing/consistency cost; no proven scale need; slows a small team |
| Single unstructured project | No boundaries → coupling, hard to test, hard to extend |
| Layered monolith without module boundaries | Duplicates the problems of a big ball of mud over time |

## Consequences

- (+) Simple deployment and local development; strong test story; one data model.
- (+) Clear boundaries keep future extraction possible.
- (−) Disciplining module boundaries requires architectural fitness checks.
- (−) A shared runtime means a bad module can affect others; mitigated by tests.
- Reversal cost: medium (extraction is possible but non-trivial).
- Reconsidered if: independent scaling, team-split, or a hard isolation boundary
  emerges.

## Verification

- Not yet verified — the solution is created in Phase 1. Evidence will be a
  dependency-direction fitness test and the module folder structure.

## Review

Engineering, at the Phase 1 gate and quarterly thereafter.
