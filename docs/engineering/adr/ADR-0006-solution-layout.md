# ADR-0006 — Solution layout, project boundaries and test strategy

**Date:** 2026-12-09
**Status:** Accepted
**Deciders:** Engineering
**Related:** ADR-0001, ADR-0002; `PROJECT_STATUS.md`; `docs/architecture/overview.md`

## Context

Phase 1 / Milestone 1 requires a concrete, buildable skeleton for the CodePilot
Academy modular monolith (ADR-0001) on the agreed stack (ADR-0002). The skeleton
must make module boundaries visible without adding empty layers or unused
dependencies, and it must be reproducible (pinned SDK and package versions).

## Decision

1. **One solution, classic format.** `CodePilot.sln` (not `.slnx`), with the .NET
   SDK pinned by `global.json` (`10.0.401`, `rollForward: latestFeature`).
2. **Backend projects under `src/`:**
   - `CodePilot.Api` (`Microsoft.NET.Sdk.Web`) — the composition root.
   - `CodePilot.AI`, `CodePilot.Execution`, `CodePilot.Database` — class libraries
     that are **module seams** (namespace anchors). They hold no behavior yet.
   - `CodePilot.Api` references the three modules (composition root, ADR-0001).
3. **Frontend** lives in `src/CodePilot.Web` (React + TypeScript + Vite) and builds
   independently of the .NET solution.
4. **Tests** live under `tests/` (xUnit + `WebApplicationFactory` for API
   integration tests; Vitest + Testing Library for the frontend).
5. **Documentation stays as Markdown under `docs/`.** A dedicated `CodePilot.Docs`
   project is **not** created in Milestone 1 because it would be an empty layer
   (the milestone's own rule). A documentation project (e.g. DocFX) is introduced
   only when a concrete need exists.
6. **Shared build settings** come from `Directory.Build.props` (target framework,
   nullable, warnings-as-errors, analyzers); style comes from `.editorconfig`.

## Alternatives

| Alternative | Why rejected |
|---|---|
| Multiple solutions | Extra overhead for one deployable unit |
| Module projects without `Api` references | Loses the composition-root structure; modules would be invisible in the graph |
| An empty `CodePilot.Docs` .NET project | Violates "no empty layers"; documentation is already Markdown under `docs/` |
| `.slnx` (the .NET 10 default) | The product spec explicitly names `CodePilot.sln` |
| Domain/Application/Infrastructure split now | Premature; would add empty layers before there is code |

## Consequences

- (+) Clear, minimal, buildable modular-monolith skeleton; boundaries are visible.
- (+) Reproducible via `global.json` and pinned npm versions.
- (−) Module seams contain only a `Name` constant until later milestones.
- (−) Documentation tooling may later justify revisiting decision 5.
- Reversal cost: low (structure only).

## Verification

- `dotnet build CodePilot.sln -c Release` → 0 warnings, 0 errors.
- `dotnet test CodePilot.sln -c Release` → 2/2 passing (`HealthEndpointTests`).
- `npm run build` / `npm run test` in `src/CodePilot.Web` → build OK, 2/2 passing.

## Review

Engineering, at the Phase 1 gate.
