# Master Checklist — Status Matrix

> **Generated file — do not edit by hand.** Produced from
> [`MASTER-CHECKLIST.md`](MASTER-CHECKLIST.md) and
> [`checklist.manifest.json`](checklist.manifest.json) by
> `node scripts/checklist/generate-status.mjs`.

**Updated:** 2026-12-26

## Summary

| Status | Count |
|---|---:|
| ✅ Implemented | 59 |
| ◐ Partial | 19 |
| ○ Open | 109 |
| ⏸ Deferred | 0 |
| — N/A | 0 |
| **Total** | **187** |

Domains (16): A11Y, AI, ARCH, ASMT, AUTH, BE, CUR, DB, EXEC, FE, GOV, IDE, OPS, PERF, PRD, TEST.

- **P0:** 89 items — 32 implemented, 57 open/partial.
- **P1:** 98 items — 27 implemented, 71 open/partial.

## P0 open items

| ID | Item | Status | Phase | Evidence / note |
|---|---|---|---|---|
| CP-PRD-001 | Product vision and positioning | ○ Open | Phase 1 |  |
| CP-PRD-002 | Target audience and personas | ○ Open | Phase 1 |  |
| CP-PRD-003 | Functional requirements | ○ Open | Phase 1 |  |
| CP-PRD-004 | Non-functional requirements (perf/reliability/security/a11y) | ○ Open | Phase 1 |  |
| CP-PRD-005 | Acceptance criteria per feature | ○ Open | Phase 1 |  |
| CP-PRD-006 | Requirements-to-test traceability | ○ Open | Phase 1 |  |
| CP-PRD-007 | Internationalization requirement (EN canonical + TR) | ○ Open | Phase 1 |  |
| CP-PRD-008 | Curriculum scope and levels defined | ○ Open | Phase 1 |  |
| CP-PRD-009 | Content targets (modules/lessons/questions/projects) | ○ Open | Phase 1 |  |
| CP-PRD-010 | Competitive/reference analysis | ○ Open | Phase 1 |  |
| CP-DB-004 | Indexes and constraints | ◐ Partial | Phase 1 | Composite PK, cascade FK and (UserId, LastViewedAtUtc) index on lesson_progress; Identity/schema_info constraints; query/index tuning later |
| CP-DB-005 | Transactions for critical operations | ○ Open | Phase 1 |  |
| CP-DB-006 | Concurrency handling | ○ Open | Phase 1 |  |
| CP-DB-007 | Auditability for important operations | ○ Open | Phase 1 |  |
| CP-DB-008 | Soft/hard delete policy | ○ Open | Phase 1 |  |
| CP-DB-009 | Full-text search (initial retrieval) | ○ Open | Phase 1 |  |
| CP-DB-010 | Extensibility toward vector search (pgvector) | ○ Open | Phase 1 |  |
| CP-DB-011 | Backup and restore path | ○ Open | Phase 1 |  |
| CP-DB-012 | Data retention and deletion | ○ Open | Phase 1 |  |
| CP-EXEC-001 | Real .NET compilation (no simulation) | ○ Open | Phase 4 |  |
| CP-EXEC-002 | Isolated execution service (separate from the app) | ○ Open | Phase 4 |  |
| CP-EXEC-003 | Non-root execution | ○ Open | Phase 4 |  |
| CP-EXEC-004 | Resource limits (CPU/memory/time/process/disk/output) | ○ Open | Phase 4 |  |
| CP-EXEC-005 | Network disabled by default | ○ Open | Phase 4 |  |
| CP-EXEC-006 | Ephemeral workspace and cleanup | ○ Open | Phase 4 |  |
| CP-EXEC-007 | No host secrets / no Docker socket to workloads | ○ Open | Phase 4 |  |
| CP-EXEC-008 | Stronger sandboxing evaluated (gVisor/Firecracker) per threat model | ○ Open | Phase 4 |  |
| CP-EXEC-009 | Abuse prevention and rate limits | ○ Open | Phase 4 |  |
| CP-EXEC-010 | Audit logs for failures and abuse | ○ Open | Phase 4 |  |
| CP-EXEC-011 | Pinned SDK version per execution environment | ○ Open | Phase 4 |  |
| CP-EXEC-012 | Hidden tests and evaluation secrets never exposed | ○ Open | Phase 4 |  |
| CP-AI-001 | Provider abstraction | ○ Open | Phase 6 |  |
| CP-AI-002 | DeepSeek provider (initial) | ○ Open | Phase 6 |  |
| CP-AI-003 | Streaming responses | ○ Open | Phase 6 |  |
| CP-AI-004 | Context engine (selective retrieval + budgeting) | ○ Open | Phase 6 |  |
| CP-AI-005 | RAG knowledge base (curated) | ○ Open | Phase 6 |  |
| CP-AI-006 | No invented sources or citations | ○ Open | Phase 6 |  |
| CP-AI-007 | Controlled application tools (typed schemas + authorization) | ○ Open | Phase 6 |  |
| CP-AI-008 | Prompt-injection defenses | ○ Open | Phase 6 |  |
| CP-AI-009 | Output validation | ○ Open | Phase 6 |  |
| CP-AI-010 | Proactive recommendation engine (deterministic rules) | ○ Open | Phase 6 |  |
| CP-AI-011 | AI optional (core works if provider unavailable) | ○ Open | Phase 6 |  |
| CP-AI-012 | Usage/cost tracking and rate limits | ○ Open | Phase 6 |  |
| CP-AI-013 | Privacy controls and data minimization | ○ Open | Phase 6 |  |
| CP-AI-014 | AI evaluation suite (not self-graded only) | ○ Open | Phase 6 |  |
| CP-AUTH-009 | CSRF/XSS/SQLi/SSRF/path-traversal protections | ◐ Partial | Phase 1 | CSRF (antiforgery) implemented for login/logout and learner mutations (view/completion/exercise check); XSS/SQLi/SSRF/traversal via framework and later reviews |
| CP-AUTH-010 | Secret management | ○ Open | Phase 1 |  |
| CP-AUTH-011 | Audit logging | ◐ Partial | Phase 1 | Identity logs auth events; dedicated audit log table later |
| CP-AUTH-012 | Account deletion and consent | ○ Open | Phase 1 |  |
| CP-TEST-001 | Test strategy / pyramid | ○ Open | Phase 1 |  |
| CP-TEST-002 | Backend unit tests | ○ Open | Phase 1 |  |
| CP-TEST-006 | Frontend E2E tests (critical flows) | ◐ Partial | Phase 1 | Real-browser Chromium end-to-end verification performed (register->verify->login->lesson->exercises->complete->persistence->TR/theme->signout), editor follow-up, redesign v1/v2, Blueprint v3 and Cobalt Studio v4 (18 steps: hero deck tabs/rotation, steps scroll, reduced-motion rotation pause, 40 overflow checks, 11 axe runs); docs/audit/2026-12-25-learner-experience-verification.md, docs/audit/2026-12-25-ui-redesign-verification.md, docs/audit/2026-12-25-ui-redesign-v2-verification.md, docs/audit/2026-12-26-ui-redesign-v3-verification.md, docs/audit/2026-12-26-ui-redesign-v4-verification.md; automated E2E suite not yet in CI |
| CP-TEST-007 | Execution-sandbox tests | ○ Open | Phase 1 |  |
| CP-TEST-008 | AI orchestration and tool-permission tests | ○ Open | Phase 1 |  |
| CP-TEST-010 | Regression test per fix | ○ Open | Phase 1 |  |
| CP-TEST-013 | Dependency vulnerability scan | ○ Open | Phase 1 |  |
| CP-TEST-014 | Deterministic, non-flaky tests | ○ Open | Phase 1 |  |

## Full matrix

| ID | Item | Priority | Status | Phase | Evidence / note |
|---|---|---|---|---|---|
| CP-GOV-001 | Documentation index maintained and complete | P0 | ✅ Implemented | Phase 0 | docs/README.md |
| CP-GOV-002 | AGENTS.md constitution is binding | P0 | ✅ Implemented | Phase 0 | AGENTS.md |
| CP-GOV-003 | OpenCode configuration verified against official schema | P0 | ✅ Implemented | Phase 0 | opencode.jsonc; scripts/opencode/validate-config.mjs |
| CP-GOV-004 | Quality Gates defined (PR/release/prohibitions) | P0 | ✅ Implemented | Phase 0 | docs/engineering/QUALITY-GATES.md |
| CP-GOV-005 | Phase Gates defined (entry/exit/evidence/result) | P0 | ✅ Implemented | Phase 0 | docs/engineering/PHASE-GATES.md |
| CP-GOV-006 | Regression Guard protocol defined and applied | P0 | ✅ Implemented | Phase 0 | AGENTS.md §6.1; docs/engineering/REGRESSION-GUARD.md |
| CP-GOV-007 | ADR system (index, template, rules) | P0 | ✅ Implemented | Phase 0 | docs/engineering/adr/README.md, TEMPLATE.md |
| CP-GOV-008 | Change templates (ADR/feature/phase-gate/audit) | P0 | ✅ Implemented | Phase 0 | docs/templates/{adr,feature,phase-gate,audit}.md |
| CP-GOV-009 | Checklist with stable unique IDs | P0 | ✅ Implemented | Phase 0 | docs/engineering/MASTER-CHECKLIST.md |
| CP-GOV-010 | Generated status matrix + consistency validation | P0 | ✅ Implemented | Phase 0 | scripts/checklist/generate-status.mjs; scripts/checklist/parse.mjs |
| CP-GOV-011 | CI documentation checks | P0 | ✅ Implemented | Phase 0 | .github/workflows/docs-check.yml |
| CP-GOV-012 | AI development environment documented | P0 | ✅ Implemented | Phase 0 | docs/development/AI_DEVELOPMENT_ENVIRONMENT.md |
| CP-GOV-013 | Security tooling documented | P0 | ✅ Implemented | Phase 0 | docs/development/SECURITY_TOOLING.md |
| CP-GOV-014 | Skills catalog maintained | P0 | ✅ Implemented | Phase 0 | docs/development/SKILLS_CATALOG.md; docs/engineering/SKILLS.md |
| CP-GOV-015 | Resumable project status maintained | P0 | ✅ Implemented | Phase 0 | PROJECT_STATUS.md |
| CP-PRD-001 | Product vision and positioning | P0 | ○ Open | Phase 1 |  |
| CP-PRD-002 | Target audience and personas | P0 | ○ Open | Phase 1 |  |
| CP-PRD-003 | Functional requirements | P0 | ○ Open | Phase 1 |  |
| CP-PRD-004 | Non-functional requirements (perf/reliability/security/a11y) | P0 | ○ Open | Phase 1 |  |
| CP-PRD-005 | Acceptance criteria per feature | P0 | ○ Open | Phase 1 |  |
| CP-PRD-006 | Requirements-to-test traceability | P0 | ○ Open | Phase 1 |  |
| CP-PRD-007 | Internationalization requirement (EN canonical + TR) | P0 | ○ Open | Phase 1 |  |
| CP-PRD-008 | Curriculum scope and levels defined | P0 | ○ Open | Phase 1 |  |
| CP-PRD-009 | Content targets (modules/lessons/questions/projects) | P0 | ○ Open | Phase 1 |  |
| CP-PRD-010 | Competitive/reference analysis | P0 | ○ Open | Phase 1 |  |
| CP-ARCH-001 | Architecture overview documented | P1 | ✅ Implemented | Phase 1 | docs/architecture/overview.md |
| CP-ARCH-002 | Modular monolith boundaries | P1 | ◐ Partial | Phase 1 | Module projects (Api/AI/Execution/Database/Identity/Learning) exist; Database, Identity and Learning have real content; AI/Execution remain seams (ADR-0012) |
| CP-ARCH-003 | Clean Architecture dependency rule | P1 | ◐ Partial | Phase 1 | Api is composition root; modules separated (Identity, Database, Learning); full Domain/Application/Infrastructure rules later |
| CP-ARCH-004 | SOLID principles applied | P1 | ○ Open | Phase 1 |  |
| CP-ARCH-005 | Architecture Decision Records | P1 | ○ Open | Phase 1 |  |
| CP-ARCH-006 | Architecture trade-off analysis | P1 | ○ Open | Phase 1 |  |
| CP-ARCH-007 | Architecture fitness functions (dependency/layer checks) | P1 | ○ Open | Phase 1 |  |
| CP-ARCH-008 | Cross-cutting concerns (logging/config/errors) | P1 | ◐ Partial | Phase 1 | Centralized errors + correlation + structured logging; full observability later |
| CP-ARCH-009 | API versioning strategy | P1 | ✅ Implemented | Phase 1 | src/CodePilot.Api/Endpoints/ApiV1Endpoints.cs (/api/v1); tests/CodePilot.Api.Tests/ApiV1RoutingTests.cs |
| CP-ARCH-010 | Background processing model | P1 | ○ Open | Phase 1 |  |
| CP-ARCH-011 | Extensibility for new languages/learning paths | P1 | ◐ Partial | Phase 1 | Locale registry + embedded EN/TR catalog support new languages/paths via content files and validation; full authoring/extensibility workflow later |
| CP-ARCH-012 | Deployment topology documented | P1 | ○ Open | Phase 1 |  |
| CP-FE-001 | React + TypeScript project (strict mode) | P1 | ✅ Implemented | Phase 1 | src/CodePilot.Web/package.json; src/CodePilot.Web/tsconfig.json |
| CP-FE-002 | No `any` without documented justification | P1 | ✅ Implemented | Phase 1 | src/CodePilot.Web/tsconfig.json (strict); ESLint; no `any` in src (verified) |
| CP-FE-003 | Component architecture and design-system usage | P1 | ✅ Implemented | Phase 1 | Component library + tokens + CSS Modules: src/CodePilot.Web/src/components (all 19 CSS modules restyled for Cobalt Studio, ADR-0016), design-tokens, theme; v4 studio tokens/typography/motion and rounded surfaces (src/pages/LandingPage.tsx, src/pages/landing/{HeroCompass,HeroDeck,BentoVisuals,StepsShowcase}*, src/pages/auth/AuthCard.tsx, src/layouts/{PublicLayout,AppShell}.module.css, design-tokens/tokens.ts); docs/architecture/frontend-design-system.md; ADR-0011, ADR-0016 (visual language supersedes ADR-0013/0014/0015; constraints retained) |
| CP-FE-004 | Client-side routing | P1 | ✅ Implemented | Phase 1 | Dependency-free History API router: src/CodePilot.Web/src/router.tsx; tests src/router.test.tsx; routes documented in docs/architecture/learning.md |
| CP-FE-005 | Data-fetching and caching strategy | P1 | ◐ Partial | Phase 1 | Typed fetch API client (cookie credentials, Accept-Language, CSRF cache/retry, RFC 9457 error mapping) + explicit loading/error states; no query cache/invalidation library yet |
| CP-FE-006 | State-management approach | P1 | ◐ Partial | Phase 1 | React context providers for theme/locale/auth/router + local component state; global state store not needed yet |
| CP-FE-007 | Form validation | P1 | ✅ Implemented | Phase 1 | Accessible validation states + localized server field errors: src/CodePilot.Web/src/pages/auth (FormField/FormError); tests src/pages/auth/auth-pages.test.tsx |
| CP-FE-008 | Monaco editor integration | P1 | ○ Open | Phase 1 |  |
| CP-FE-009 | Light / dark / system theming | P1 | ✅ Implemented | Phase 1 | Light/Dark/System themes: src/CodePilot.Web/src/theme (ThemeProvider, ThemeToggle, pre-paint script); tests/theme.test.tsx; ADR-0011 |
| CP-FE-010 | i18n in the UI (no hardcoded strings) | P1 | ✅ Implemented | Phase 1 | i18next wired with 6 namespaces x EN/TR = 12 files (npm run i18n:check); all UI strings localized; lesson content localized via Accept-Language; Turkish curriculum/UI copy reviewed and corrected after owner testing; tests auth/learning pages + browser TR verification (docs/audit/2026-12-25-learner-experience-verification.md) |
| CP-FE-011 | Responsive layouts (desktop/tablet/mobile) | P1 | ✅ Implemented | Phase 1 | Real-browser Chromium checks at 320/375/768/1024/1440 across public and learner pages: 75 checks + 12 editor follow-up checks + 40 redesign checks for Flight Deck v1, v2, Blueprint v3 and Cobalt Studio v4 (landing EN/TR, login, dashboard, curriculum EN/TR, lesson, profile), 0 horizontal overflow (light/dark, TR); docs/audit/2026-12-25-learner-experience-verification.md, docs/audit/2026-12-25-ui-redesign-verification.md, docs/audit/2026-12-25-ui-redesign-v2-verification.md, docs/audit/2026-12-26-ui-redesign-v3-verification.md, docs/audit/2026-12-26-ui-redesign-v4-verification.md; manual OS scaling remains open under CP-A11Y-001 |
| CP-FE-012 | PWA (manifest, offline for cached content) | P1 | ○ Open | Phase 1 |  |
| CP-BE-001 | ASP.NET Core Web API on .NET 10 LTS | P1 | ✅ Implemented | Phase 1 | src/CodePilot.Api/CodePilot.Api.csproj; ADR-0002 |
| CP-BE-002 | Dependency injection and composition root | P1 | ✅ Implemented | Phase 1 | src/CodePilot.Api/Program.cs |
| CP-BE-003 | Structured logging | P1 | ◐ Partial | Phase 1 | Default ASP.NET Core logging; structured logging later |
| CP-BE-004 | Centralized exception handling and error envelope | P1 | ✅ Implemented | Phase 1 | src/CodePilot.Api/ErrorHandling/GlobalExceptionHandler.cs; tests/CodePilot.Api.Tests/ProblemDetailsTests.cs |
| CP-BE-005 | Request validation | P1 | ✅ Implemented | Phase 1 | src/CodePilot.Api/Validation/ValidationFilter.cs; tests/CodePilot.Api.Tests/ValidationTests.cs |
| CP-BE-006 | DTOs (entities never exposed directly) | P1 | ○ Open | Phase 1 |  |
| CP-BE-007 | Async/await correctness and cancellation | P1 | ○ Open | Phase 1 |  |
| CP-BE-008 | Rate limiting and abuse protection | P1 | ✅ Implemented | Phase 1 | src/CodePilot.Api/RateLimiting/RateLimitingExtensions.cs; tests/CodePilot.Api.Tests/RateLimitTests.cs |
| CP-BE-009 | Health checks | P1 | ✅ Implemented | Phase 1 | src/CodePilot.Api/Program.cs (/health, /healthz incl. DB check); tests/CodePilot.Api.Tests/* |
| CP-BE-010 | API documentation (OpenAPI) | P1 | ✅ Implemented | Phase 1 | src/CodePilot.Api/Program.cs (AddOpenApi/MapOpenApi → /openapi/v1.json) |
| CP-BE-011 | Background jobs / job queue | P1 | ○ Open | Phase 1 |  |
| CP-BE-012 | Configuration and secrets via environment | P1 | ◐ Partial | Phase 1 | Connection string from environment (fail-fast); no secret store/rotation yet |
| CP-DB-001 | PostgreSQL configured | P0 | ✅ Implemented | Phase 1 | docker-compose.yml; src/CodePilot.Database (Npgsql); ADR-0007 |
| CP-DB-002 | EF Core model and mappings | P0 | ✅ Implemented | Phase 1 | EF Core model + mappings for schema_info, Identity (ApplicationUser/roles) and lesson_progress: src/CodePilot.Database/CodePilotDbContext.cs, Configurations/*; migration AddLessonProgress |
| CP-DB-003 | Explicit migrations | P0 | ✅ Implemented | Phase 1 | src/CodePilot.Database/Migrations (InitialCreate, AddIdentitySchema, AddDataProtectionKeys, AddLessonProgress); .github/workflows/ci.yml (drift check) |
| CP-DB-004 | Indexes and constraints | P0 | ◐ Partial | Phase 1 | Composite PK, cascade FK and (UserId, LastViewedAtUtc) index on lesson_progress; Identity/schema_info constraints; query/index tuning later |
| CP-DB-005 | Transactions for critical operations | P0 | ○ Open | Phase 1 |  |
| CP-DB-006 | Concurrency handling | P0 | ○ Open | Phase 1 |  |
| CP-DB-007 | Auditability for important operations | P0 | ○ Open | Phase 1 |  |
| CP-DB-008 | Soft/hard delete policy | P0 | ○ Open | Phase 1 |  |
| CP-DB-009 | Full-text search (initial retrieval) | P0 | ○ Open | Phase 1 |  |
| CP-DB-010 | Extensibility toward vector search (pgvector) | P0 | ○ Open | Phase 1 |  |
| CP-DB-011 | Backup and restore path | P0 | ○ Open | Phase 1 |  |
| CP-DB-012 | Data retention and deletion | P0 | ○ Open | Phase 1 |  |
| CP-CUR-001 | Learning path → module → lesson hierarchy | P1 | ✅ Implemented | Phase 2 | Learning path -> module -> lesson catalog: src/CodePilot.Learning/Content/curriculum-{en,tr}.json, LearningCatalog; API/UI; tests LearningTests + learning-pages.test.tsx; ADR-0012 |
| CP-CUR-002 | Lesson template (objectives/examples/mistakes/summary) | P1 | ✅ Implemented | Phase 2 | Published lessons include objectives, sections (code/tables/callouts), common mistakes, exercises (with localized editor templates) and explanations; enforced by LearningCatalog validation; ADR-0012 |
| CP-CUR-003 | Required curriculum levels (1–10) | P1 | ○ Open | Phase 2 |  |
| CP-CUR-004 | Version metadata on lessons (C#/.NET version) | P1 | ○ Open | Phase 2 |  |
| CP-CUR-005 | Evidence-informed teaching methods | P1 | ○ Open | Phase 2 |  |
| CP-CUR-006 | No fixed learner-type labeling | P1 | ○ Open | Phase 2 |  |
| CP-CUR-007 | Progression sequence for difficult concepts | P1 | ○ Open | Phase 2 |  |
| CP-CUR-008 | Mastery estimation from multiple signals | P1 | ○ Open | Phase 2 |  |
| CP-CUR-009 | Content-validation tooling | P1 | ✅ Implemented | Phase 2 | LearningCatalog startup validation (structure, IDs, answer keys, regexes, EN/TR parity) + tests/CodePilot.Api.Tests/LearningTests.cs (catalog test) |
| CP-CUR-010 | Authoritative references (official docs) | P1 | ○ Open | Phase 2 |  |
| CP-CUR-011 | Original content (no wholesale copying) | P1 | ✅ Implemented | Phase 2 | Original EN/TR lessons authored in src/CodePilot.Learning/Content; no wholesale copying |
| CP-CUR-012 | Content management (draft/review/published/archived) | P1 | ◐ Partial | Phase 2 | Published/coming-soon status in embedded catalog; no authoring/review/archive workflow or CMS yet |
| CP-ASMT-001 | Multiple question types (full set) | P1 | ○ Open | Phase 3 |  |
| CP-ASMT-002 | Question metadata | P1 | ○ Open | Phase 3 |  |
| CP-ASMT-003 | Answer evaluation (programmatic where possible) | P1 | ◐ Partial | Phase 3 | Server-side single-choice check + static regex requirement checks: src/CodePilot.Learning/LearningService.cs (CheckExerciseAsync); CodeEditor autocomplete/templates are UI aids only; real code compilation/execution deferred (ADR-0004) |
| CP-ASMT-004 | Explanations and plausible distractors | P1 | ◐ Partial | Phase 3 | Explanations and plausible distractors included in the first two lessons; full question bank and pedagogical review later |
| CP-ASMT-005 | Progressive hints | P1 | ○ Open | Phase 3 |  |
| CP-ASMT-006 | No ambiguous or trick questions | P1 | ○ Open | Phase 3 |  |
| CP-ASMT-007 | Duplicate detection | P1 | ○ Open | Phase 3 |  |
| CP-ASMT-008 | Executable coding exercises | P1 | ○ Open | Phase 3 | Static answer checks only; executable coding exercises require the isolated execution service (ADR-0004) |
| CP-ASMT-009 | Spaced-repetition suitability flags | P1 | ○ Open | Phase 3 |  |
| CP-ASMT-010 | Answer-key validation | P1 | ○ Open | Phase 3 |  |
| CP-IDE-001 | Monaco editor | P1 | ○ Open | Phase 4 |  |
| CP-IDE-002 | Multi-file project management | P1 | ○ Open | Phase 4 |  |
| CP-IDE-003 | Diagnostics and error highlighting | P1 | ○ Open | Phase 4 |  |
| CP-IDE-004 | Standard input/output/error display | P1 | ○ Open | Phase 4 |  |
| CP-IDE-005 | Execution status and duration | P1 | ○ Open | Phase 4 |  |
| CP-IDE-006 | Save / reset / restore and submission | P1 | ○ Open | Phase 4 |  |
| CP-IDE-007 | Test results surface | P1 | ○ Open | Phase 4 |  |
| CP-IDE-008 | Hidden server-side tests | P1 | ○ Open | Phase 4 |  |
| CP-IDE-009 | Keyboard shortcuts and themes | P1 | ○ Open | Phase 4 |  |
| CP-IDE-010 | Resizable panels and responsive behavior | P1 | ○ Open | Phase 4 |  |
| CP-EXEC-001 | Real .NET compilation (no simulation) | P0 | ○ Open | Phase 4 |  |
| CP-EXEC-002 | Isolated execution service (separate from the app) | P0 | ○ Open | Phase 4 |  |
| CP-EXEC-003 | Non-root execution | P0 | ○ Open | Phase 4 |  |
| CP-EXEC-004 | Resource limits (CPU/memory/time/process/disk/output) | P0 | ○ Open | Phase 4 |  |
| CP-EXEC-005 | Network disabled by default | P0 | ○ Open | Phase 4 |  |
| CP-EXEC-006 | Ephemeral workspace and cleanup | P0 | ○ Open | Phase 4 |  |
| CP-EXEC-007 | No host secrets / no Docker socket to workloads | P0 | ○ Open | Phase 4 |  |
| CP-EXEC-008 | Stronger sandboxing evaluated (gVisor/Firecracker) per threat model | P0 | ○ Open | Phase 4 |  |
| CP-EXEC-009 | Abuse prevention and rate limits | P0 | ○ Open | Phase 4 |  |
| CP-EXEC-010 | Audit logs for failures and abuse | P0 | ○ Open | Phase 4 |  |
| CP-EXEC-011 | Pinned SDK version per execution environment | P0 | ○ Open | Phase 4 |  |
| CP-EXEC-012 | Hidden tests and evaluation secrets never exposed | P0 | ○ Open | Phase 4 |  |
| CP-AI-001 | Provider abstraction | P0 | ○ Open | Phase 6 |  |
| CP-AI-002 | DeepSeek provider (initial) | P0 | ○ Open | Phase 6 |  |
| CP-AI-003 | Streaming responses | P0 | ○ Open | Phase 6 |  |
| CP-AI-004 | Context engine (selective retrieval + budgeting) | P0 | ○ Open | Phase 6 |  |
| CP-AI-005 | RAG knowledge base (curated) | P0 | ○ Open | Phase 6 |  |
| CP-AI-006 | No invented sources or citations | P0 | ○ Open | Phase 6 |  |
| CP-AI-007 | Controlled application tools (typed schemas + authorization) | P0 | ○ Open | Phase 6 |  |
| CP-AI-008 | Prompt-injection defenses | P0 | ○ Open | Phase 6 |  |
| CP-AI-009 | Output validation | P0 | ○ Open | Phase 6 |  |
| CP-AI-010 | Proactive recommendation engine (deterministic rules) | P0 | ○ Open | Phase 6 |  |
| CP-AI-011 | AI optional (core works if provider unavailable) | P0 | ○ Open | Phase 6 |  |
| CP-AI-012 | Usage/cost tracking and rate limits | P0 | ○ Open | Phase 6 |  |
| CP-AI-013 | Privacy controls and data minimization | P0 | ○ Open | Phase 6 |  |
| CP-AI-014 | AI evaluation suite (not self-graded only) | P0 | ○ Open | Phase 6 |  |
| CP-AUTH-001 | Registration / login / logout | P0 | ✅ Implemented | Phase 1 | src/CodePilot.Api/Endpoints/AuthEndpoints.cs; tests/CodePilot.Api.Tests/AuthRegistrationTests.cs, AuthLoginTests.cs, AuthSessionTests.cs; frontend auth pages: src/CodePilot.Web/src/pages/auth; browser verification docs/audit/2026-12-25-learner-experience-verification.md |
| CP-AUTH-002 | Password reset and email verification | P0 | ✅ Implemented | Phase 1 | Email verification + password reset: src/CodePilot.Api/Endpoints/AuthEndpoints.cs; tests/CodePilot.Api.Tests/EmailVerificationTests.cs, PasswordResetTests.cs; frontend verify/reset pages + tests |
| CP-AUTH-003 | Secure password hashing | P0 | ✅ Implemented | Phase 1 | ASP.NET Core Identity PBKDF2 hashing; tests/CodePilot.Api.Tests/AuthRegistrationTests.cs |
| CP-AUTH-004 | Secure session management | P0 | ✅ Implemented | Phase 1 | src/CodePilot.Api/Identity/ApiIdentityExtensions.cs (cookie + Data Protection keys in DB); tests/CodePilot.Api.Tests/CookieTests.cs, DataProtectionTests.cs |
| CP-AUTH-005 | Server-side authorization | P0 | ✅ Implemented | Phase 1 | Deny-by-default fallback policy + central policies: src/CodePilot.Api/Authorization/AuthorizationPolicies.cs; src/CodePilot.Api/Program.cs; tests/CodePilot.Api.Tests/AuthorizationTests.cs, AuthorizationPolicyTests.cs; ADR-0010 |
| CP-AUTH-006 | Role separation (learner/editor/admin) | P0 | ✅ Implemented | Phase 1 | Roles mapped to policies (learner/content-editor/administrator): src/CodePilot.Api/Authorization/AuthorizationPolicies.cs; tests/CodePilot.Api.Tests/AuthorizationTests.cs; docs/architecture/authorization.md |
| CP-AUTH-007 | Cross-user data isolation | P0 | ✅ Implemented | Phase 1 | Per-user learner progress derived only from IUserContext.UserId: src/CodePilot.Learning/LearningService.cs; cross-user isolation test: tests/CodePilot.Api.Tests/LearningTests.cs (Progress_IsPersistedPerUser_AndOtherLearnersAreIsolated); docs/architecture/learning.md |
| CP-AUTH-008 | Brute-force protection and rate limiting | P0 | ✅ Implemented | Phase 1 | src/CodePilot.Api/RateLimiting/RateLimitingExtensions.cs; AuthLoginTests (lockout) |
| CP-AUTH-009 | CSRF/XSS/SQLi/SSRF/path-traversal protections | P0 | ◐ Partial | Phase 1 | CSRF (antiforgery) implemented for login/logout and learner mutations (view/completion/exercise check); XSS/SQLi/SSRF/traversal via framework and later reviews |
| CP-AUTH-010 | Secret management | P0 | ○ Open | Phase 1 |  |
| CP-AUTH-011 | Audit logging | P0 | ◐ Partial | Phase 1 | Identity logs auth events; dedicated audit log table later |
| CP-AUTH-012 | Account deletion and consent | P0 | ○ Open | Phase 1 |  |
| CP-TEST-001 | Test strategy / pyramid | P0 | ○ Open | Phase 1 |  |
| CP-TEST-002 | Backend unit tests | P0 | ○ Open | Phase 1 |  |
| CP-TEST-003 | Backend integration tests (real PostgreSQL) | P0 | ✅ Implemented | Phase 1 | tests/CodePilot.Api.Tests/DatabaseIntegrationTests.cs, LearningTests.cs (real PostgreSQL) |
| CP-TEST-004 | API and authorization tests | P0 | ✅ Implemented | Phase 1 | tests/CodePilot.Api.Tests/AuthorizationTests.cs (real HTTP + PostgreSQL), AuthorizationPolicyTests.cs, UserContextTests.cs, LearningTests.cs (401/403/CSRF/isolation) |
| CP-TEST-005 | Frontend component tests | P0 | ✅ Implemented | Phase 1 | Frontend: src/CodePilot.Web/src/**/*.test.tsx -> 254 tests across 34 files (components, i18n, theme, router, API client, auth, learning pages, CodeEditor, axe, landing experience incl. HeroDeck tabs/rotation, auth showcase; Cobalt Studio token contrast suite 14 tests / 243 tokens verified 2026-12-26) |
| CP-TEST-006 | Frontend E2E tests (critical flows) | P0 | ◐ Partial | Phase 1 | Real-browser Chromium end-to-end verification performed (register->verify->login->lesson->exercises->complete->persistence->TR/theme->signout), editor follow-up, redesign v1/v2, Blueprint v3 and Cobalt Studio v4 (18 steps: hero deck tabs/rotation, steps scroll, reduced-motion rotation pause, 40 overflow checks, 11 axe runs); docs/audit/2026-12-25-learner-experience-verification.md, docs/audit/2026-12-25-ui-redesign-verification.md, docs/audit/2026-12-25-ui-redesign-v2-verification.md, docs/audit/2026-12-26-ui-redesign-v3-verification.md, docs/audit/2026-12-26-ui-redesign-v4-verification.md; automated E2E suite not yet in CI |
| CP-TEST-007 | Execution-sandbox tests | P0 | ○ Open | Phase 1 |  |
| CP-TEST-008 | AI orchestration and tool-permission tests | P0 | ○ Open | Phase 1 |  |
| CP-TEST-009 | Content-validation tests | P0 | ✅ Implemented | Phase 1 | LearningCatalog validation + tests/CodePilot.Api.Tests/LearningTests.cs (CurriculumCatalog_HasMatchingLocales_AndPublishedLessonsAreComplete) |
| CP-TEST-010 | Regression test per fix | P0 | ○ Open | Phase 1 |  |
| CP-TEST-011 | CI build/test gates | P0 | ✅ Implemented | Phase 1 | .github/workflows/ci.yml (backend + frontend jobs) |
| CP-TEST-012 | Migration drift check in CI | P0 | ✅ Implemented | Phase 1 | .github/workflows/ci.yml (dotnet ef migrations has-pending-model-changes); verified locally 2026-12-25 |
| CP-TEST-013 | Dependency vulnerability scan | P0 | ○ Open | Phase 1 |  |
| CP-TEST-014 | Deterministic, non-flaky tests | P0 | ○ Open | Phase 1 |  |
| CP-A11Y-001 | WCAG 2.2 AA target | P1 | ◐ Partial | Phase 1 | WCAG 2.2 AA adopted. M39-4F closed automated/design-system scope; learner screens added with page axe tests + real Chromium axe (10 first-slice checks + 4 editor follow-up checks). Flight Deck v1/v2, Blueprint v3 and Cobalt Studio v4 passed 11 real-browser axe runs each (0 violations incl. color contrast) and reduced-motion checks; hero deck auto-rotation has a pause/play control (WCAG 2.2.2) and no new infinite decorative animation was added in v2/v3/v4. Manual checks remain open: real screen reader, OS text scaling + 200% zoom/reflow, real Windows forced-colors / High Contrast, long translations/real content, future screens. See docs/audit/2026-12-24-m39-4f-a11y-audit.md, docs/audit/2026-12-25-learner-experience-verification.md, docs/audit/2026-12-25-ui-redesign-v2-verification.md, docs/audit/2026-12-26-ui-redesign-v4-verification.md. |
| CP-A11Y-002 | Keyboard navigation and visible focus | P1 | ✅ Implemented | Phase 1 | Global :focus-visible ring; keyboard tests; M39-4F 008/009 decisions; learner/public shell skip link (first Tab -> visible skip link -> Enter focuses #main-content) + route focus management: src/CodePilot.Web/src/layouts/PublicLayout.tsx, AppShell.tsx, App.tsx; browser verification docs/audit/2026-12-25-learner-experience-verification.md |
| CP-A11Y-003 | Semantic HTML and ARIA | P1 | ✅ Implemented | Phase 1 | Native-first semantics; component axe tests; page-level axe tests src/pages/a11y-pages.test.tsx; WAI-ARIA tablist panels in HeroDeck (mounted with hidden) + keyboard tests; real Chromium axe 0 violations on landing/login/dashboard/curriculum/lesson/profile incl. 11 redesign runs each for v1, v2, Blueprint v3 and Cobalt Studio v4 (light/dark, EN/TR); docs/audit/2026-12-25-learner-experience-verification.md, docs/audit/2026-12-25-ui-redesign-verification.md, docs/audit/2026-12-25-ui-redesign-v2-verification.md, docs/audit/2026-12-26-ui-redesign-v3-verification.md, docs/audit/2026-12-26-ui-redesign-v4-verification.md |
| CP-A11Y-004 | Contrast and 44×44 touch targets | P1 | ◐ Partial | Phase 1 | Token contrast assertions (M39-4F-001) + C+ 44x44 icon hit areas (M39-4F-005; hero deck rotation toggle also 44x44), monogram contrast (M39-4F-006), wrapping tabs (M39-4F-007). Ocean/night/sky/cloud fixed-surface pairs asserted >=4.5:1 in tokens.contrast.test.ts (rewritten for ADR-0016, 14 contrast tests / 243 tokens); new screens and Cobalt Studio v4 pass real Chromium axe with color-contrast enabled (0 violations; 11 runs each for v1/v2/v3/v4); manual/OS contrast checks and future target-size review remain; text buttons/links/form fields are outside the 44px icon-control scope. |
| CP-A11Y-005 | Reduced-motion support | P1 | ✅ Implemented | Phase 1 | prefers-reduced-motion rule (styles/global.css) + animations disabled in indicators/button CSS; GSAP landing choreography, Three.js HeroCompass (voxel C# studio scene in v4) and HeroDeck auto-rotation are skipped/paused under reduced motion (src/pages/LandingPage.tsx, src/pages/landing/{HeroCompass,HeroDeck,StepsShowcase}.tsx); explicit pause/play rotation control (WCAG 2.2.2, 44x44), no new infinite decorative animation in v2/v3/v4; unit tests src/pages/landing/landing-experience.test.tsx + real Chromium reduced-motion run for v4 (no canvas, 18 reveals 0 hidden, rotation paused 6s); docs/audit/2026-12-25-ui-redesign-verification.md, docs/audit/2026-12-25-ui-redesign-v2-verification.md, docs/audit/2026-12-26-ui-redesign-v4-verification.md |
| CP-A11Y-006 | Accessible forms and dialogs | P1 | ✅ Implemented | Phase 1 | FormField/FormError wiring + Dialog focus trap/Escape/focus restore tests; auth forms and ExerciseCard/CodeEditor use FormField/Textarea/RadioGroup/Checkbox; CodeEditor tests cover keyboard listbox/next-value interactions; src/pages/auth tests + src/learning/CodeEditor.test.tsx |
| CP-A11Y-007 | Screen-reader pass | P1 | ○ Open | Phase 1 | Real screen-reader pass not run yet (axe/AX-tree checks are not a substitute); tracked as an open manual validation in docs/audit/2026-12-24-m39-4f-a11y-audit.md |
| CP-A11Y-008 | Loading / empty / error states | P1 | ✅ Implemented | Phase 1 | Spinner/Skeleton/EmptyState/Alert/Progress components + page loading/empty/error/success states (dashboard, curriculum, lesson, auth, profile); tests src/pages/auth/auth-pages.test.tsx, src/pages/learning-pages.test.tsx |
| CP-A11Y-009 | Clear, understandable language | P1 | ○ Open | Phase 1 |  |
| CP-A11Y-010 | Automated a11y checks (axe) | P1 | ✅ Implemented | Phase 1 | axe-core in component/showcase tests and page-level src/pages/a11y-pages.test.tsx; real Chromium axe 10 first-slice + 4 editor follow-up + 11 redesign v1 runs + 11 v2 runs + 11 Blueprint v3 runs + 11 Cobalt Studio v4 runs (light/dark, EN/TR) 0 violations incl. color-contrast: docs/audit/2026-12-25-learner-experience-verification.md, docs/audit/2026-12-25-ui-redesign-verification.md, docs/audit/2026-12-25-ui-redesign-v2-verification.md, docs/audit/2026-12-26-ui-redesign-v3-verification.md, docs/audit/2026-12-26-ui-redesign-v4-verification.md |
| CP-PERF-001 | Query optimization and indexes | P1 | ○ Open | Phase 9 |  |
| CP-PERF-002 | Caching strategy | P1 | ○ Open | Phase 9 |  |
| CP-PERF-003 | Pagination | P1 | ○ Open | Phase 9 |  |
| CP-PERF-004 | Frontend bundle-size budget | P1 | ○ Open | Phase 9 |  |
| CP-PERF-005 | AI streaming latency budget | P1 | ○ Open | Phase 9 |  |
| CP-PERF-006 | Execution queueing and isolation | P1 | ○ Open | Phase 9 |  |
| CP-PERF-007 | Load testing with thresholds | P1 | ○ Open | Phase 9 |  |
| CP-PERF-008 | Observability (metrics and health) | P1 | ○ Open | Phase 9 |  |
| CP-OPS-001 | Docker / Compose for local development | P1 | ◐ Partial | Phase 1 | Compose defines the db service only; application container later |
| CP-OPS-002 | Environment configuration | P1 | ◐ Partial | Phase 1 | Environment-based configuration documented; secret store later |
| CP-OPS-003 | Database init and migrations on deploy | P1 | ○ Open | Phase 1 |  |
| CP-OPS-004 | Health checks and readiness | P1 | ○ Open | Phase 1 |  |
| CP-OPS-005 | Backup and recovery | P1 | ○ Open | Phase 1 |  |
| CP-OPS-006 | Rollback strategy | P1 | ○ Open | Phase 1 |  |
| CP-OPS-007 | Release-readiness checklist | P1 | ○ Open | Phase 1 |  |
| CP-OPS-008 | Structured logs and monitoring integration | P1 | ○ Open | Phase 1 |  |
| CP-OPS-009 | Incident response / runbook | P1 | ○ Open | Phase 1 |  |
| CP-OPS-010 | Secret rotation | P1 | ○ Open | Phase 1 |  |
| CP-OPS-011 | Semantic versioning and changelog | P1 | ○ Open | Phase 1 |  |
| CP-OPS-012 | Definition of Done enforced | P1 | ○ Open | Phase 1 |  |

## Notes

- `Open` means required but not started; it is the default for product items before their phase.
- `N/A` items are deliberately out of scope and carry a justification.
- `Implemented` never means certified/compliant; it means verifiable evidence exists.
