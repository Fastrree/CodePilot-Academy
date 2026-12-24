# Roadmap

> Phased plan. Detailed gate definitions and evidence requirements live in
> [`docs/engineering/PHASE-GATES.md`](docs/engineering/PHASE-GATES.md). This file
> is the high-level map; `PROJECT_STATUS.md` is the live status.

Legend: `[x]` done · `[~]` in progress · `[ ]` pending · `[!]` deferred/blocked

---

## Phase 0 — Repository, architecture & governance foundation

- [x] Documentation & governance system (gates, checklists, ADRs, templates)
- [x] Verified OpenCode configuration and project-specific agents/skills/commands
- [x] Development-environment documentation
- [x] Checklist automation and consistency validation
- [x] Phase 0 gate report

## Phase 1 — Core foundation

- [x] Initialize solution (`CodePilot.sln`) and projects (Api, AI, Execution, Database, Web)
- [x] Frontend skeleton (React + TypeScript + Vite)
- [x] Health-check endpoint + integration tests
- [x] CI build/test pipeline
- [x] PostgreSQL + EF Core foundation, first migration, database health check
- [x] API foundations/conventions (`/api/v1`, ProblemDetails, validation, correlation, localization, OpenAPI)
- [x] Authentication endpoints (register/login/logout/me) with cookie session and CSRF
- [x] Email verification and password reset (log-only email in development; provider deferred)
- [x] Authentication security hardening (Data Protection key persistence, CORS, cookie lifetime review)
- [x] Authorization policy framework and default-deny fallback (M3.7)
- [x] Design system: brand tokens, light/dark/system theming, component library (M3.8)
- [x] Add i18n (EN + TR) architecture (M3.9 4A–4E: locale catalogues, race-safe locale switching, LanguageSwitcher, localized shell)
- [ ] Introduces first MCP integrations, verified (`docs/development/OPENCODE_SETUP.md`)

## Phase 2 — Curriculum and learning experience

- [x] Curriculum data model (embedded EN/TR catalog + validation; ADR-0012)
- [~] Module/lesson management and authoring (static catalog; authoring UI later)
- [x] Lesson pages, objectives, knowledge checks (static checks; execution later)
- [~] Initial high-quality curriculum (C# Foundations: 2 published lessons; more upcoming)

## Phase 3 — Assessment and progress

- [~] Question types and answer evaluation (single-choice + static code checks)
- [~] Explanations and hints (first lessons include explanations and hints)
- [~] Progress tracking and mastery estimates (per-user progress; mastery later)
- [~] Learner dashboard and learning events (dashboard done; event analytics later)

## Phase 4 — Coding environment

- [ ] Monaco integration; file/project management
- [ ] Real .NET compilation and execution
- [ ] Isolated execution service (sandboxing, limits, cleanup)
- [ ] Test evaluation, hidden tests, monitoring

## Phase 5 — Projects and practical learning

- [ ] Project paths and milestones
- [ ] Project assessments and cumulative exercises
- [ ] Capstone support

## Phase 6 — AI architecture and tutor

- [ ] Provider abstraction; DeepSeek provider; streaming
- [ ] Context engine; RAG retrieval
- [ ] Global, lesson, and IDE assistants; progressive hints
- [ ] Usage/cost controls; privacy controls; AI evaluation tests

## Phase 7 — Proactive learning companion

- [ ] Learning-event analysis
- [ ] Deterministic recommendation rules; weak-topic detection
- [ ] Review/study-plan suggestions; notification preferences

## Phase 8 — Spaced repetition and analytics

- [ ] Review scheduling (documented algorithm)
- [ ] Daily review sessions; topic-level analytics

## Phase 9 — Hardening and release preparation

- [ ] Full test pass; accessibility; security checks
- [ ] Performance review; deployment verification; backup/recovery drills
- [ ] Documentation and production configuration

---

## Deferred decisions

| Date | Decision | Reason |
|---|---|---|
| 2026-12-09 | MCP servers (Context7/GitHub/Playwright) not enabled at Phase 0 | No product code yet; enabled and verified in Phase 1 when needed |
| 2026-12-09 | Microservices not introduced | Modular monolith chosen; split only on demonstrated need |
| 2026-12-09 | Voice features deferred | Not a launch dependency (future-ready only) |
