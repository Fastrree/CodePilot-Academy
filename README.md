# CodePilot Academy

**Learn. Build. Master.**

CodePilot Academy is an international, AI-powered software-engineering learning
platform that takes a learner from programming beginner to professional C#/.NET
developer — through a structured curriculum, a real in-browser C# coding
environment, project-based learning, mastery tracking, spaced repetition, and a
proactive AI learning companion.

The initial specialization is **C# and the .NET ecosystem**.

> **Status:** Phase 0 (governance) is complete and passed independent audit.
> Phase 1 (core foundation) is in progress — **Milestone 1 (solution & project
> skeleton)** is done. See [`PROJECT_STATUS.md`](PROJECT_STATUS.md).

---

## Repository layout

```text
codepilot-academy/
├── AGENTS.md                    # AI development constitution (Turkish)
├── opencode.jsonc               # OpenCode project config (permissions, agents)
├── CodePilot.sln                # .NET solution
├── global.json                  # Pinned .NET SDK
├── Directory.Build.props        # Shared .NET build settings
├── .editorconfig
├── src/
│   ├── CodePilot.Api            # ASP.NET Core Web API — composition root
│   ├── CodePilot.AI             # AI module seam (later: provider abstraction, RAG)
│   ├── CodePilot.Execution      # isolated code-execution seam (later: sandbox)
│   ├── CodePilot.Database       # data-access seam (later: PostgreSQL + EF Core)
│   └── CodePilot.Web            # React + TypeScript + Vite frontend
├── tests/
│   └── CodePilot.Api.Tests      # xUnit integration tests
├── docs/                        # Canonical technical documentation (English)
├── scripts/                     # Automation (checklist, config, link checks)
└── .github/workflows/           # CI
```

Architecture and module boundaries: [`docs/architecture/overview.md`](docs/architecture/overview.md).

## Prerequisites

- .NET SDK **10.0.401** (pinned by `global.json`; any 10.0.4xx feature band)
- Node.js **24+** and npm 11+ (frontend)

## Build and test

Backend:

```powershell
dotnet build CodePilot.sln -c Release
dotnet test  CodePilot.sln -c Release
```

Run the API (default `http://localhost:5080`):

```powershell
dotnet run --project src/CodePilot.Api
# GET /health  -> JSON   ; GET /healthz -> Healthy
```

Frontend:

```powershell
cd src/CodePilot.Web
npm install
npm run dev        # http://localhost:5173
npm run typecheck
npm run lint
npm run test
npm run build
```

## Database (local development)

```powershell
cp .env.example .env          # set POSTGRES_PASSWORD in .env (git-ignored)
docker compose up -d db
$env:ConnectionStrings__CodePilot = "Host=localhost;Port=5432;Database=codepilot;Username=codepilot;Password=<your .env password>"
dotnet tool restore
dotnet ef database update --project src/CodePilot.Database
```

Migrations are a controlled step (never automatic at startup). Full guide:
[`docs/operations/local-development.md`](docs/operations/local-development.md).

## Documentation

- Canonical docs (English): [`docs/README.md`](docs/README.md)
- AI behavior rules (Turkish): [`AGENTS.md`](AGENTS.md)
- Engineering gates: [`docs/engineering/QUALITY-GATES.md`](docs/engineering/QUALITY-GATES.md),
  [`docs/engineering/REGRESSION-GUARD.md`](docs/engineering/REGRESSION-GUARD.md)
- Development environment: [`docs/development/`](docs/development/)

## Ground rules (short version)

1. Never claim work is done or tests pass without evidence.
2. Never simulate C# compilation or execution — it must be real.
3. Treat all learner code as untrusted; run it only in the isolated service.
4. Never expose secrets to the frontend or to source control.
5. Keep the development AI and the in-product runtime AI strictly separate.
6. Apply the Regression Guard before committing.
