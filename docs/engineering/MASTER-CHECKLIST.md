# CodePilot Academy — Master Checklist

> Canonical, ID'd list of every concept CodePilot Academy tracks. IDs are
> **permanent and unique**: never renumber, never reuse a retired ID.
> Status values: `Implemented`, `Partial`, `Open`, `Deferred`, `N/A`
> (`N/A` requires a justification). `Implemented` requires verifiable evidence.
>
> **Status matrix (generated):** [`MASTER-CHECKLIST-STATUS.md`](MASTER-CHECKLIST-STATUS.md)
> — produced from this file plus [`checklist.manifest.json`](checklist.manifest.json)
> by `scripts/checklist/generate-status.mjs`. Do not edit the generated file by hand.
>
> **Current-scope subset with evidence:** [`APPLICABLE-CHECKLIST.md`](APPLICABLE-CHECKLIST.md).
>
> **How to use:** a change references the IDs it touches. Priority: `P0`
> (security/data loss/blocking), `P1` (scale/quality/experience), `P2`
> (maturity/improvement).

---

## 1. Engineering governance & documentation (`GOV`)

- [ ] **CP-GOV-001** Documentation index maintained and complete
- [ ] **CP-GOV-002** AGENTS.md constitution is binding
- [ ] **CP-GOV-003** OpenCode configuration verified against official schema
- [ ] **CP-GOV-004** Quality Gates defined (PR/release/prohibitions)
- [ ] **CP-GOV-005** Phase Gates defined (entry/exit/evidence/result)
- [ ] **CP-GOV-006** Regression Guard protocol defined and applied
- [ ] **CP-GOV-007** ADR system (index, template, rules)
- [ ] **CP-GOV-008** Change templates (ADR/feature/phase-gate/audit)
- [ ] **CP-GOV-009** Checklist with stable unique IDs
- [ ] **CP-GOV-010** Generated status matrix + consistency validation
- [ ] **CP-GOV-011** CI documentation checks
- [ ] **CP-GOV-012** AI development environment documented
- [ ] **CP-GOV-013** Security tooling documented
- [ ] **CP-GOV-014** Skills catalog maintained
- [ ] **CP-GOV-015** Resumable project status maintained

## 2. Product & requirements (`PRD`)

- [ ] **CP-PRD-001** Product vision and positioning
- [ ] **CP-PRD-002** Target audience and personas
- [ ] **CP-PRD-003** Functional requirements
- [ ] **CP-PRD-004** Non-functional requirements (perf/reliability/security/a11y)
- [ ] **CP-PRD-005** Acceptance criteria per feature
- [ ] **CP-PRD-006** Requirements-to-test traceability
- [ ] **CP-PRD-007** Internationalization requirement (EN canonical + TR)
- [ ] **CP-PRD-008** Curriculum scope and levels defined
- [ ] **CP-PRD-009** Content targets (modules/lessons/questions/projects)
- [ ] **CP-PRD-010** Competitive/reference analysis

## 3. Architecture (`ARCH`)

- [ ] **CP-ARCH-001** Architecture overview documented
- [ ] **CP-ARCH-002** Modular monolith boundaries
- [ ] **CP-ARCH-003** Clean Architecture dependency rule
- [ ] **CP-ARCH-004** SOLID principles applied
- [ ] **CP-ARCH-005** Architecture Decision Records
- [ ] **CP-ARCH-006** Architecture trade-off analysis
- [ ] **CP-ARCH-007** Architecture fitness functions (dependency/layer checks)
- [ ] **CP-ARCH-008** Cross-cutting concerns (logging/config/errors)
- [ ] **CP-ARCH-009** API versioning strategy
- [ ] **CP-ARCH-010** Background processing model
- [ ] **CP-ARCH-011** Extensibility for new languages/learning paths
- [ ] **CP-ARCH-012** Deployment topology documented

## 4. Frontend (`FE`)

- [ ] **CP-FE-001** React + TypeScript project (strict mode)
- [ ] **CP-FE-002** No `any` without documented justification
- [ ] **CP-FE-003** Component architecture and design-system usage
- [ ] **CP-FE-004** Client-side routing
- [ ] **CP-FE-005** Data-fetching and caching strategy
- [ ] **CP-FE-006** State-management approach
- [ ] **CP-FE-007** Form validation
- [ ] **CP-FE-008** Monaco editor integration
- [ ] **CP-FE-009** Light / dark / system theming
- [ ] **CP-FE-010** i18n in the UI (no hardcoded strings)
- [ ] **CP-FE-011** Responsive layouts (desktop/tablet/mobile)
- [ ] **CP-FE-012** PWA (manifest, offline for cached content)

## 5. Backend / C# & .NET (`BE`)

- [ ] **CP-BE-001** ASP.NET Core Web API on .NET 10 LTS
- [ ] **CP-BE-002** Dependency injection and composition root
- [ ] **CP-BE-003** Structured logging
- [ ] **CP-BE-004** Centralized exception handling and error envelope
- [ ] **CP-BE-005** Request validation
- [ ] **CP-BE-006** DTOs (entities never exposed directly)
- [ ] **CP-BE-007** Async/await correctness and cancellation
- [ ] **CP-BE-008** Rate limiting and abuse protection
- [ ] **CP-BE-009** Health checks
- [ ] **CP-BE-010** API documentation (OpenAPI)
- [ ] **CP-BE-011** Background jobs / job queue
- [ ] **CP-BE-012** Configuration and secrets via environment

## 6. Database & data integrity (`DB`)

- [ ] **CP-DB-001** PostgreSQL configured
- [ ] **CP-DB-002** EF Core model and mappings
- [ ] **CP-DB-003** Explicit migrations
- [ ] **CP-DB-004** Indexes and constraints
- [ ] **CP-DB-005** Transactions for critical operations
- [ ] **CP-DB-006** Concurrency handling
- [ ] **CP-DB-007** Auditability for important operations
- [ ] **CP-DB-008** Soft/hard delete policy
- [ ] **CP-DB-009** Full-text search (initial retrieval)
- [ ] **CP-DB-010** Extensibility toward vector search (pgvector)
- [ ] **CP-DB-011** Backup and restore path
- [ ] **CP-DB-012** Data retention and deletion

## 7. Curriculum & educational quality (`CUR`)

- [ ] **CP-CUR-001** Learning path → module → lesson hierarchy
- [ ] **CP-CUR-002** Lesson template (objectives/examples/mistakes/summary)
- [ ] **CP-CUR-003** Required curriculum levels (1–10)
- [ ] **CP-CUR-004** Version metadata on lessons (C#/.NET version)
- [ ] **CP-CUR-005** Evidence-informed teaching methods
- [ ] **CP-CUR-006** No fixed learner-type labeling
- [ ] **CP-CUR-007** Progression sequence for difficult concepts
- [ ] **CP-CUR-008** Mastery estimation from multiple signals
- [ ] **CP-CUR-009** Content-validation tooling
- [ ] **CP-CUR-010** Authoritative references (official docs)
- [ ] **CP-CUR-011** Original content (no wholesale copying)
- [ ] **CP-CUR-012** Content management (draft/review/published/archived)

## 8. Assessment & question bank (`ASMT`)

- [ ] **CP-ASMT-001** Multiple question types (full set)
- [ ] **CP-ASMT-002** Question metadata
- [ ] **CP-ASMT-003** Answer evaluation (programmatic where possible)
- [ ] **CP-ASMT-004** Explanations and plausible distractors
- [ ] **CP-ASMT-005** Progressive hints
- [ ] **CP-ASMT-006** No ambiguous or trick questions
- [ ] **CP-ASMT-007** Duplicate detection
- [ ] **CP-ASMT-008** Executable coding exercises
- [ ] **CP-ASMT-009** Spaced-repetition suitability flags
- [ ] **CP-ASMT-010** Answer-key validation

## 9. Coding environment (`IDE`)

- [ ] **CP-IDE-001** Monaco editor
- [ ] **CP-IDE-002** Multi-file project management
- [ ] **CP-IDE-003** Diagnostics and error highlighting
- [ ] **CP-IDE-004** Standard input/output/error display
- [ ] **CP-IDE-005** Execution status and duration
- [ ] **CP-IDE-006** Save / reset / restore and submission
- [ ] **CP-IDE-007** Test results surface
- [ ] **CP-IDE-008** Hidden server-side tests
- [ ] **CP-IDE-009** Keyboard shortcuts and themes
- [ ] **CP-IDE-010** Resizable panels and responsive behavior

## 10. Secure code execution (`EXEC`)

- [ ] **CP-EXEC-001** Real .NET compilation (no simulation)
- [ ] **CP-EXEC-002** Isolated execution service (separate from the app)
- [ ] **CP-EXEC-003** Non-root execution
- [ ] **CP-EXEC-004** Resource limits (CPU/memory/time/process/disk/output)
- [ ] **CP-EXEC-005** Network disabled by default
- [ ] **CP-EXEC-006** Ephemeral workspace and cleanup
- [ ] **CP-EXEC-007** No host secrets / no Docker socket to workloads
- [ ] **CP-EXEC-008** Stronger sandboxing evaluated (gVisor/Firecracker) per threat model
- [ ] **CP-EXEC-009** Abuse prevention and rate limits
- [ ] **CP-EXEC-010** Audit logs for failures and abuse
- [ ] **CP-EXEC-011** Pinned SDK version per execution environment
- [ ] **CP-EXEC-012** Hidden tests and evaluation secrets never exposed

## 11. AI tutor, RAG & safety (`AI`)

- [ ] **CP-AI-001** Provider abstraction
- [ ] **CP-AI-002** DeepSeek provider (initial)
- [ ] **CP-AI-003** Streaming responses
- [ ] **CP-AI-004** Context engine (selective retrieval + budgeting)
- [ ] **CP-AI-005** RAG knowledge base (curated)
- [ ] **CP-AI-006** No invented sources or citations
- [ ] **CP-AI-007** Controlled application tools (typed schemas + authorization)
- [ ] **CP-AI-008** Prompt-injection defenses
- [ ] **CP-AI-009** Output validation
- [ ] **CP-AI-010** Proactive recommendation engine (deterministic rules)
- [ ] **CP-AI-011** AI optional (core works if provider unavailable)
- [ ] **CP-AI-012** Usage/cost tracking and rate limits
- [ ] **CP-AI-013** Privacy controls and data minimization
- [ ] **CP-AI-014** AI evaluation suite (not self-graded only)

## 12. Authentication, authorization & privacy (`AUTH`)

- [ ] **CP-AUTH-001** Registration / login / logout
- [ ] **CP-AUTH-002** Password reset and email verification
- [ ] **CP-AUTH-003** Secure password hashing
- [ ] **CP-AUTH-004** Secure session management
- [ ] **CP-AUTH-005** Server-side authorization
- [ ] **CP-AUTH-006** Role separation (learner/editor/admin)
- [ ] **CP-AUTH-007** Cross-user data isolation
- [ ] **CP-AUTH-008** Brute-force protection and rate limiting
- [ ] **CP-AUTH-009** CSRF/XSS/SQLi/SSRF/path-traversal protections
- [ ] **CP-AUTH-010** Secret management
- [ ] **CP-AUTH-011** Audit logging
- [ ] **CP-AUTH-012** Account deletion and consent

## 13. Testing, regression & CI/CD (`TEST`)

- [ ] **CP-TEST-001** Test strategy / pyramid
- [ ] **CP-TEST-002** Backend unit tests
- [ ] **CP-TEST-003** Backend integration tests (real PostgreSQL)
- [ ] **CP-TEST-004** API and authorization tests
- [ ] **CP-TEST-005** Frontend component tests
- [ ] **CP-TEST-006** Frontend E2E tests (critical flows)
- [ ] **CP-TEST-007** Execution-sandbox tests
- [ ] **CP-TEST-008** AI orchestration and tool-permission tests
- [ ] **CP-TEST-009** Content-validation tests
- [ ] **CP-TEST-010** Regression test per fix
- [ ] **CP-TEST-011** CI build/test gates
- [ ] **CP-TEST-012** Migration drift check in CI
- [ ] **CP-TEST-013** Dependency vulnerability scan
- [ ] **CP-TEST-014** Deterministic, non-flaky tests

## 14. Accessibility & UX (`A11Y`)

- [ ] **CP-A11Y-001** WCAG 2.2 AA target
- [ ] **CP-A11Y-002** Keyboard navigation and visible focus
- [ ] **CP-A11Y-003** Semantic HTML and ARIA
- [ ] **CP-A11Y-004** Contrast and 44×44 touch targets
- [ ] **CP-A11Y-005** Reduced-motion support
- [ ] **CP-A11Y-006** Accessible forms and dialogs
- [ ] **CP-A11Y-007** Screen-reader pass
- [ ] **CP-A11Y-008** Loading / empty / error states
- [ ] **CP-A11Y-009** Clear, understandable language
- [ ] **CP-A11Y-010** Automated a11y checks (axe)

## 15. Performance (`PERF`)

- [ ] **CP-PERF-001** Query optimization and indexes
- [ ] **CP-PERF-002** Caching strategy
- [ ] **CP-PERF-003** Pagination
- [ ] **CP-PERF-004** Frontend bundle-size budget
- [ ] **CP-PERF-005** AI streaming latency budget
- [ ] **CP-PERF-006** Execution queueing and isolation
- [ ] **CP-PERF-007** Load testing with thresholds
- [ ] **CP-PERF-008** Observability (metrics and health)

## 16. Operations & release readiness (`OPS`)

- [ ] **CP-OPS-001** Docker / Compose for local development
- [ ] **CP-OPS-002** Environment configuration
- [ ] **CP-OPS-003** Database init and migrations on deploy
- [ ] **CP-OPS-004** Health checks and readiness
- [ ] **CP-OPS-005** Backup and recovery
- [ ] **CP-OPS-006** Rollback strategy
- [ ] **CP-OPS-007** Release-readiness checklist
- [ ] **CP-OPS-008** Structured logs and monitoring integration
- [ ] **CP-OPS-009** Incident response / runbook
- [ ] **CP-OPS-010** Secret rotation
- [ ] **CP-OPS-011** Semantic versioning and changelog
- [ ] **CP-OPS-012** Definition of Done enforced

---

## Rules

- An item is never marked `Implemented` without evidence (see `PHASE-GATES.md`).
- `N/A` items require a written justification.
- Every new feature updates at least one ID or an ADR.
- If a gate is `FAIL`, the next phase does not start.
