# CodePilot Academy — Documentation Index

> **Canonical technical documentation.** This directory is the single source of
> truth for technical matters. AI behavior rules live in
> [`../AGENTS.md`](../AGENTS.md) and `../.opencode/` (Turkish); if they ever
> conflict with `docs/`, `docs/` wins.

This index lists every canonical document, its **purpose**, and its
**relationship** to the rest of the system. When you add a document, add it
here.

---

## 0. Read first

| Document | Purpose | Relationship |
|---|---|---|
| [`../AGENTS.md`](../AGENTS.md) | AI constitution: rule priority, evidence rule, decision authority, Regression Guard | Binding operational rules; overrides nothing in `docs/` |
| [`../PROJECT_STATUS.md`](../PROJECT_STATUS.md) | Live, resumable status | Points into gates and roadmap |
| [`../ROADMAP.md`](../ROADMAP.md) | Phased plan | Detailed by `engineering/PHASE-GATES.md` |
| [`engineering/QUALITY-GATES.md`](engineering/QUALITY-GATES.md) | Per-PR / per-release gates and prohibitions | Enforced by CI + `REGRESSION-GUARD.md` |
| [`engineering/REGRESSION-GUARD.md`](engineering/REGRESSION-GUARD.md) | Mandatory post-change verification protocol | Reference for `AGENTS.md` §6.1 |

---

## 1. Engineering governance (`docs/engineering/`)

| Document | Purpose | Relationship |
|---|---|---|
| [`engineering/PHASE-GATES.md`](engineering/PHASE-GATES.md) | Phase entry/exit criteria, required evidence, PASS/CONDITIONAL/FAIL results | Uses the master checklist for item IDs |
| [`engineering/QUALITY-GATES.md`](engineering/QUALITY-GATES.md) | Commit/PR/release gates, prohibitions, evidence retention | Consumes `REGRESSION-GUARD.md`; referenced by `AGENTS.md` |
| [`engineering/REGRESSION-GUARD.md`](engineering/REGRESSION-GUARD.md) | How to prove old behavior is intact for each risk domain | Cited by `AGENTS.md` §6.1 and Quality Gates |
| [`engineering/MASTER-CHECKLIST.md`](engineering/MASTER-CHECKLIST.md) | Canonical, ID'd checklist of all CodePilot concepts | Source list for the status matrix |
| [`engineering/MASTER-CHECKLIST-STATUS.md`](engineering/MASTER-CHECKLIST-STATUS.md) | Generated status matrix (P0/P1/P2 + evidence) | **Generated** from the master checklist; do not edit by hand |
| [`engineering/APPLICABLE-CHECKLIST.md`](engineering/APPLICABLE-CHECKLIST.md) | Current-scope subset with status + evidence | Maps a subset of the master checklist to evidence |
| [`engineering/SKILLS.md`](engineering/SKILLS.md) | Inventory of installed skills (source, license, commit) | Indexes `.opencode/skills/` |
| [`engineering/adr/README.md`](engineering/adr/README.md) | ADR index and authoring rules | Governs `engineering/adr/ADR-*.md` |
| [`engineering/adr/TEMPLATE.md`](engineering/adr/TEMPLATE.md) | Canonical ADR template | Canonical form of `templates/adr.md` |

## 2. Architecture (`docs/architecture/`)

| Document | Purpose | Relationship |
|---|---|---|
| [`architecture/overview.md`](architecture/overview.md) | Solution layout, modules, dependency direction, runtime, build/test | Realizes ADR-0001, ADR-0002, ADR-0006 |
| [`architecture/identity.md`](architecture/identity.md) | Identity schema (tables, roles) and the migration procedure | Realizes ADR-0007 |
| [`architecture/api.md`](architecture/api.md) | API conventions: versioning, errors, validation, correlation, localization, OpenAPI | Foundation for Identity endpoints |
| [`architecture/authentication.md`](architecture/authentication.md) | Cookie authentication: endpoints, cookie/CSRF configuration, flows | Realizes ADR-0008 |
| [`architecture/authorization.md`](architecture/authorization.md) | Deny-by-default policies, role matrix, anonymous inventory, `IUserContext` | Realizes ADR-0010 |
| [`architecture/frontend-design-system.md`](architecture/frontend-design-system.md) | Design tokens, Cobalt Studio identity/typography/motion, theming, component library, a11y and responsive results | Realizes ADR-0011, ADR-0016 (constraints from ADR-0013/0014/0015) |
| [`architecture/learning.md`](architecture/learning.md) | Learner experience: embedded localized curriculum, progress model, static exercises, endpoints and frontend routes | Realizes ADR-0012 |

## 2b. Architecture decision records (`docs/engineering/adr/`)

| Document | Purpose | Relationship |
|---|---|---|
| [`adr/ADR-0001-modular-monolith.md`](engineering/adr/ADR-0001-modular-monolith.md) | Modular monolith + Clean Architecture over microservices | Architectural foundation |
| [`adr/ADR-0002-tech-stack.md`](engineering/adr/ADR-0002-tech-stack.md) | React/TS/ASP.NET Core/PostgreSQL/.NET 10 baseline | Depends on ADR-0001 |
| [`adr/ADR-0003-ai-provider-abstraction.md`](engineering/adr/ADR-0003-ai-provider-abstraction.md) | Provider abstraction; DeepSeek first; runtime ≠ dev AI | Constrains AI module |
| [`adr/ADR-0004-isolated-code-execution.md`](engineering/adr/ADR-0004-isolated-code-execution.md) | Isolated execution service for untrusted C# | Security-critical |
| [`adr/ADR-0005-i18n-and-brand.md`](engineering/adr/ADR-0005-i18n-brand-theming.md) | EN-canonical i18n + centralized brand/theming | Cross-cutting UI |
| [`adr/ADR-0006-solution-layout.md`](engineering/adr/ADR-0006-solution-layout.md) | Solution layout, project boundaries and test strategy | Realizes ADR-0001/0002 |
| [`adr/ADR-0007-database-access-and-migrations.md`](engineering/adr/ADR-0007-database-access-and-migrations.md) | Database access, connection strings and migration policy | Security-critical |
| [`adr/ADR-0008-authentication-architecture.md`](engineering/adr/ADR-0008-authentication-architecture.md) | Authentication, session and CSRF architecture | Security-critical |
| [`adr/ADR-0009-data-protection-keys.md`](engineering/adr/ADR-0009-data-protection-keys.md) | Data Protection key storage and production hardening | Security-critical |
| [`adr/ADR-0010-authorization-architecture.md`](engineering/adr/ADR-0010-authorization-architecture.md) | Authorization architecture (deny-by-default, policies, user context) | Security-critical |
| [`adr/ADR-0011-frontend-design-system.md`](engineering/adr/ADR-0011-frontend-design-system.md) | Frontend design system (tokens, theming, component library) | Cross-cutting UI |
| [`adr/ADR-0012-learning-experience-and-progress.md`](engineering/adr/ADR-0012-learning-experience-and-progress.md) | Learning content, learner progress and static exercise checks | First learner slice; precedes execution sandbox |
| [`adr/ADR-0013-visual-identity-motion-graphics.md`](engineering/adr/ADR-0013-visual-identity-motion-graphics.md) | Flight Deck visual identity, self-hosted fonts, GSAP motion, Three.js hero scene | Superseded by ADR-0015 (visual language; constraints remain) |
| [`adr/ADR-0014-interactive-flight-deck-v2.md`](engineering/adr/ADR-0014-interactive-flight-deck-v2.md) | Flight Deck v2: interactive hero deck, upgraded Three.js globe, bento features, scroll-driven lesson console, split-screen auth | Superseded in part by ADR-0015 (visual language; patterns remain) |
| [`adr/ADR-0015-blueprint-flight-manual.md`](engineering/adr/ADR-0015-blueprint-flight-manual.md) | Blueprint Flight Manual: cobalt blueprint sheets, drafting paper, highlighter annotations, ink manual pages | Superseded by ADR-0016 (visual language; constraints remain) |
| [`adr/ADR-0016-cobalt-studio-redesign.md`](engineering/adr/ADR-0016-cobalt-studio-redesign.md) | Cobalt Studio: ice-blue canvas, rounded surfaces, royal-blue ocean panels, navy night terminals, brand-sky accents; every component library module and page restyled | Supersedes the visual language of ADR-0013/0014/0015; cross-cutting UI |

## 3. Product (`docs/product/`)

| Document | Purpose | Relationship |
|---|---|---|
| [`product/vision.md`](product/vision.md) | Product vision, audience, positioning | Input to architecture and curriculum |
| [`product/non-functional-requirements.md`](product/non-functional-requirements.md) | Performance, reliability, security, a11y targets | Referenced by Quality Gates |

## 4. Security & privacy (`docs/security/`)

| Document | Purpose | Relationship |
|---|---|---|
| [`security/threat-model.md`](security/threat-model.md) | Assets, trust boundaries, STRIDE/DREAD | Informs execution-sandbox and AI design |
| [`security/data-inventory.md`](security/data-inventory.md) | Learner data inventory, retention/deletion | Bounds AI context and privacy controls |

## 5. Development environment (`docs/development/`)

| Document | Purpose | Relationship |
|---|---|---|
| [`development/AI_DEVELOPMENT_ENVIRONMENT.md`](development/AI_DEVELOPMENT_ENVIRONMENT.md) | The whole dev AI ecosystem: model, skills, agents, MCP, permissions | Umbrella; links the three below |
| [`development/OPENCODE_SETUP.md`](development/OPENCODE_SETUP.md) | OpenCode config, agents/commands/skills, MCP setup & verification | Operational detail for the ecosystem |
| [`development/SECURITY_TOOLING.md`](development/SECURITY_TOOLING.md) | Gitleaks/Semgrep/Trivy/Dependabot plan and CI integration | Feeds Quality Gates |
| [`development/SKILLS_CATALOG.md`](development/SKILLS_CATALOG.md) | Skill catalog: purpose, inputs, when to load | Ties to `engineering/SKILLS.md` and `.opencode/skills/` |

## 6. Operations (`docs/operations/`)

| Document | Purpose | Relationship |
|---|---|---|
| [`operations/local-development.md`](operations/local-development.md) | Local setup: PostgreSQL, connection string, migrations, tests | Executes ADR-0007 |
| [`operations/release-readiness.md`](operations/release-readiness.md) | Pre-release verification sequence | Executes Quality Gates for a release |

## 7. Audit (`docs/audit/`)

| Document | Purpose | Relationship |
|---|---|---|
| [`audit/AUDIT-METHODOLOGY.md`](audit/AUDIT-METHODOLOGY.md) | Independent audit method and finding format | Produces dated reports in `docs/audit/` |
| [`audit/2026-12-09-phase0-audit.md`](audit/2026-12-09-phase0-audit.md) | Phase 0 independent audit + remediation report | Evidence for the Phase 0 gate |
| [`audit/2026-12-24-m39-4f-a11y-audit.md`](audit/2026-12-24-m39-4f-a11y-audit.md) | M39-4F visual & accessibility audit results (M39-4F-001–009) | Canonical record for M39-4F; referenced by checklist, quality gates and regression guard |
| [`audit/2026-12-25-learner-experience-verification.md`](audit/2026-12-25-learner-experience-verification.md) | First learner experience verification (tests, migration, real-browser flow, responsive, axe, open manual items) | Evidence for M3.10 / ADR-0012; keeps manual a11y validations open |
| [`audit/2026-12-25-ui-redesign-verification.md`](audit/2026-12-25-ui-redesign-verification.md) | Flight Deck UI redesign verification (gates, bundle, Chromium motion/fallback, overflow, axe, reduced motion) | Evidence for ADR-0013 |
| [`audit/2026-12-25-ui-redesign-v2-verification.md`](audit/2026-12-25-ui-redesign-v2-verification.md) | Flight Deck v2 verification (interactive deck/rotation controls, steps scroll activation, upgraded hero scene, gates, bundle, overflow, axe, reduced motion) | Evidence for ADR-0014 |
| [`audit/2026-12-26-ui-redesign-v3-verification.md`](audit/2026-12-26-ui-redesign-v3-verification.md) | Blueprint Flight Manual v3 verification (tokens, tests, voxel hero, plates, steps/auth/dashboard, overflow, axe, reduced motion) | Evidence for ADR-0015 |
| [`audit/2026-12-26-ui-redesign-v4-verification.md`](audit/2026-12-26-ui-redesign-v4-verification.md) | Cobalt Studio v4 verification (tokens, tests, component-library and page restyle, voxel hero, plates, steps/auth/dashboard, overflow, axe, reduced motion) | Evidence for ADR-0016 |

## 8. Templates (`docs/templates/`)

| Template | Use |
|---|---|
| [`templates/adr.md`](templates/adr.md) | New architecture decision record |
| [`templates/feature.md`](templates/feature.md) | New feature/module document |
| [`templates/phase-gate.md`](templates/phase-gate.md) | New phase gate |
| [`templates/audit.md`](templates/audit.md) | New audit report |

---

## Documentation rules

1. One canonical file per topic; no duplicate canonical copies in other languages.
2. The status matrix is generated: run `node scripts/checklist/generate-status.mjs`.
3. Every master-checklist ID is unique and stable; renumbering is forbidden.
4. An accepted ADR is not edited — write a new ADR and mark the old one
   `Superseded by ADR-NNNN`.
5. A code change updates its related document in the **same** commit.
6. Unverified claims are marked `unverified`; evidence is required for `Implemented`.
