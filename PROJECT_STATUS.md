# Project Status

> **Resumable status file.** Read this first after any context limit or
> interruption. Keep it accurate: never mark work complete without evidence
> (`AGENTS.md` §3).

- **Product:** CodePilot Academy
- **Repository:** `codepilot-academy`
- **Current phase:** Phase 1 — Core foundation
- **Current milestone:** Phase 1 / **Milestone 1 — Solution & Project Skeleton** — **DONE**
- **Phase 0 gate:** PASS (see `docs/engineering/PHASE-GATES.md`)
- **Last updated:** 2026-12-09

---

## Milestone 1 — Solution & Project Skeleton (2026-12-09)

Delivered and verified:

| Deliverable | Status | Evidence |
|---|---|---|
| `CodePilot.sln` + pinned SDK | Done | `CodePilot.sln`, `global.json` (10.0.401) |
| Backend projects (Api, AI, Execution, Database) | Done | `src/CodePilot.*` |
| Frontend skeleton (React + TS + Vite) | Done | `src/CodePilot.Web` |
| Shared build/style standards | Done | `Directory.Build.props`, `.editorconfig` |
| Health-check endpoint | Done | `GET /health`, `GET /healthz` in `src/CodePilot.Api/Program.cs` |
| Branded start screen | Done | `src/CodePilot.Web/src/App.tsx`, `src/styles/global.css` |
| Backend test project | Done | `tests/CodePilot.Api.Tests` (2 tests) |
| Frontend test project | Done | `src/CodePilot.Web/src/App.test.tsx` (2 tests) |
| CI build/test pipeline | Done | `.github/workflows/ci.yml` |
| Docs & checklist updated | Done | `docs/architecture/overview.md`, `ADR-0006`, checklist manifest |

### Verified commands (real results)

| Command | Result |
|---|---|
| `dotnet build CodePilot.sln -c Release` | 0 warnings, 0 errors |
| `dotnet test CodePilot.sln -c Release` | 2/2 passed |
| API run + `GET /health` | 200, JSON with modules |
| API run + `GET /healthz` | 200 `Healthy` |
| `npm run typecheck` | clean |
| `npm run lint` | clean |
| `npm run test` | 2/2 passed |
| `npm run build` | production bundle built |

> **Local environment note:** the machine had a stale `MSBuildSDKsPath`
> environment variable pointing at a non-installed SDK (`10.0.201`), which broke
> all `.NET` project evaluation (repo-independent). Clearing it
> (`Remove-Item Env:MSBuildSDKsPath`) fixes local builds. This is a machine
> setting, not a repository requirement; CI is unaffected.

## How to resume

1. Read `AGENTS.md`, then `docs/README.md`.
2. Read the current phase gate in `docs/engineering/PHASE-GATES.md`.
3. Run the checks:
   `dotnet build CodePilot.sln -c Release`, `dotnet test CodePilot.sln -c Release`,
   and under `src/CodePilot.Web`: `npm run typecheck && npm run lint && npm run test && npm run build`;
   `node scripts/checklist/verify.mjs`, `node scripts/checklist/generate-status.mjs --check`,
   `node scripts/opencode/validate-config.mjs`, `node scripts/docs/check-links.mjs`.

## Open items / known limitations

- **B-08 — RESOLVED (2026-12-09):** `origin` was added
  (`https://github.com/Fastrree/CodePilot-Academy.git`). The repository was
  created with the **SHA-256** object format and is now **public**, which cannot
  interoperate with a SHA-1 repository; the local repository was converted from
  SHA-1 to **SHA-256** (history preserved, 9 commits) and pushed. `main` tracks
  and is in sync with `origin/main`.
- **SHA-256 repository caveat:** the GitHub Actions `checkout` action was updated
  to **v7** (v4 cannot fetch SHA-256 commits) and the SDK's bundled **SourceLink**
  is disabled (`Directory.Build.props`) because it only validates SHA-1 commit
  ids. Re-enable SourceLink when the SDK supports SHA-256 repositories.
- **CI billing:** the account's included GitHub Actions minutes were exhausted
  (`$12/$12`); the repository was made **public**, where Actions minutes are free,
  so CI now runs.
- **`CodePilot.Docs` (open decision):** the product spec lists a `CodePilot.Docs`
  project; Milestone 1 kept documentation as Markdown under `docs/` and did **not**
  create an empty project (see ADR-0006, decision 5). Confirm whether a dedicated
  docs project (e.g. DocFX) is wanted.
- i18n not wired yet (English strings are temporary); design-system toggle not yet
  built; PostgreSQL/EF Core, auth, AI, and execution sandbox are later milestones.

## Next step

Await owner approval to proceed within Phase 1 (e.g., PostgreSQL/EF Core setup and
first migration, API conventions, design system, i18n) — or to ratify the
`CodePilot.Docs` decision.
