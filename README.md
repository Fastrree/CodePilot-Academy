# CodePilot Academy

**Learn. Build. Master.**

CodePilot Academy is an international, AI-powered software-engineering learning
platform that takes a learner from programming beginner to professional C#/.NET
developer — through a structured curriculum, a real in-browser C# coding
environment, project-based learning, mastery tracking, spaced repetition, and a
proactive AI learning companion.

The initial specialization is **C# and the .NET ecosystem**. The architecture is
designed to support additional languages and learning paths later.

> **Status:** The project is in **Phase 0 — repository, architecture, and
> engineering-governance foundation**. No product code has been written yet.
> See [`PROJECT_STATUS.md`](PROJECT_STATUS.md) for the live status.

---

## What this repository is (and is not)

This must become a **real, usable educational product** — not a static
prototype, landing page, UI mockup, or a collection of disconnected demos. Every
feature is expected to be implemented, tested, documented, and verified.

Baseline technology stack:

| Layer | Technology |
|---|---|
| Frontend | React + TypeScript + Vite + Monaco Editor |
| Backend | ASP.NET Core Web API, C# (.NET 10 LTS) |
| Database | PostgreSQL + Entity Framework Core (explicit migrations) |
| Infrastructure | Docker / Docker Compose |
| Architecture | Modular monolith + Clean Architecture |
| AI | Provider abstraction (DeepSeek first), RAG, controlled tools |
| Code execution | Isolated service that compiles and runs untrusted C# |

---

## Repository layout

```text
codepilot-academy/
├── AGENTS.md                    # AI development constitution (Turkish)
├── opencode.jsonc               # OpenCode project config (permissions, agents)
├── README.md                    # This file
├── PROJECT_STATUS.md            # Live, resumable status
├── ROADMAP.md                   # Phased plan
├── .opencode/
│   ├── agents/                  # Specialized subagents
│   ├── commands/                # Reusable slash commands
│   └── skills/                  # On-demand project skills
├── docs/                        # Canonical technical documentation (English)
│   ├── README.md                # Documentation index
│   ├── engineering/             # Gates, checklists, ADRs
│   ├── development/             # AI dev environment, OpenCode, security tooling
│   ├── architecture/            # Architecture overview
│   ├── product/                 # Vision, NFRs, acceptance criteria
│   ├── security/                # Threat model, data inventory
│   ├── operations/              # Deployment, runbooks, release readiness
│   └── templates/               # ADR / feature / phase-gate / audit templates
├── scripts/                     # Automation (checklist status, validation)
└── .github/workflows/           # CI gates
```

---

## Documentation and rules

- **Canonical technical documentation lives in [`docs/`](docs/README.md)
  (English).** It is the single source of truth on technical matters.
- **AI behavior rules live in [`AGENTS.md`](AGENTS.md) and `.opencode/`
  (Turkish).** If the two ever conflict, `docs/` wins.
- Engineering gates: [`docs/engineering/QUALITY-GATES.md`](docs/engineering/QUALITY-GATES.md)
  and [`docs/engineering/REGRESSION-GUARD.md`](docs/engineering/REGRESSION-GUARD.md).

## Development environment

The project is developed with OpenCode. Setup, permissions, installed tools, and
verification steps are documented under [`docs/development/`](docs/development/):

- [`docs/development/AI_DEVELOPMENT_ENVIRONMENT.md`](docs/development/AI_DEVELOPMENT_ENVIRONMENT.md)
- [`docs/development/OPENCODE_SETUP.md`](docs/development/OPENCODE_SETUP.md)
- [`docs/development/SECURITY_TOOLING.md`](docs/development/SECURITY_TOOLING.md)
- [`docs/development/SKILLS_CATALOG.md`](docs/development/SKILLS_CATALOG.md)

## Ground rules (short version)

1. Never claim work is done or tests pass without evidence.
2. Never simulate C# compilation or execution — it must be real.
3. Treat all learner code as untrusted; run it only in the isolated service.
4. Never expose secrets to the frontend or to source control.
5. Keep the development AI and the in-product runtime AI strictly separate.
6. Apply the Regression Guard before committing.
