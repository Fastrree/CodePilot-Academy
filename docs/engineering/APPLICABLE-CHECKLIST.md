# Applicable Checklist

> The current-scope subset of [`MASTER-CHECKLIST.md`](MASTER-CHECKLIST.md), with
> status and evidence. The full generated matrix is
> [`MASTER-CHECKLIST-STATUS.md`](MASTER-CHECKLIST-STATUS.md).

**Last updated:** 2026-12-26
**Scope:** Phase 1 foundation + **M3.10 first learner experience** (public/auth
screens, learner shell, learning path, two published C# lessons EN/TR, static
exercises, persistent per-user progress) + **M3.11–M3.14 UI redesign rounds
(Flight Deck v1/v2, Blueprint v3 and Cobalt Studio v4)** + M39-4F/4G accessibility
records. Phase 0 governance records are retained in §6.

Statuses follow [`checklist.manifest.json`](checklist.manifest.json);
`Implemented` requires evidence. Master checklist IDs are permanent and unchanged.

## Status summary (current scope listed below)

| Status | Count |
|---|---:|
| Implemented | 27 |
| Partial | 8 |
| Open | 1 |
| N/A | 0 |

## 1. Current-scope items

| ID | Item | Status | Evidence / remaining |
|---|---|---|---|
| CP-FE-001 | React + TypeScript (strict) | Implemented | `src/CodePilot.Web/package.json`; `tsconfig.json` |
| CP-FE-002 | No `any` without justification | Implemented | strict `tsconfig.json`; ESLint; no `any` in `src` |
| CP-FE-003 | Component architecture and design-system usage | Implemented | `src/components` (all 19 CSS modules restyled for Cobalt Studio, ADR-0016), `design-tokens`, `theme`; v4 studio tokens/typography/motion and rounded surfaces (`src/pages/LandingPage.{tsx,module.css}`, `src/pages/landing/{HeroDeck,HeroCompass,BentoVisuals,StepsShowcase}*`, `src/pages/auth/AuthCard.tsx`, `src/layouts/{PublicLayout,AppShell}.module.css`, `tokens.ts`); `docs/architecture/frontend-design-system.md`; ADR-0011, ADR-0016 (visual language supersedes ADR-0013/0014/0015; constraints retained) |
| CP-FE-004 | Client-side routing | Implemented | `src/router.tsx`; `src/router.test.tsx`; routes in `docs/architecture/learning.md` |
| CP-FE-005 | Data-fetching and caching strategy | Partial | typed fetch client (credentials, `Accept-Language`, CSRF cache/retry, RFC 9457 errors) + loading/error states; no query cache library yet |
| CP-FE-006 | State-management approach | Partial | React context providers (theme/locale/auth/router) + local state; global store not needed yet |
| CP-FE-007 | Form validation | Implemented | auth forms with FormField/FormError + localized server field errors; `src/pages/auth/auth-pages.test.tsx` |
| CP-FE-009 | Light / dark / system theming | Implemented | `src/theme`; `tests/theme.test.tsx`; browser dark/light checks |
| CP-FE-010 | i18n in the UI (no hardcoded strings) | Implemented | 6 namespaces × EN/TR = 12 files (`npm run i18n:check`); all UI strings localized; lesson content localized via `Accept-Language`; TR browser verification |
| CP-FE-011 | Responsive layouts | Implemented | real-browser Chromium 320/375/768/1024/1440 on public + learner pages: 75 checks + 12 editor + 40 redesign checks for v1/v2/v3/v4, 0 horizontal overflow; manual OS scaling still open under CP-A11Y-001 |
| CP-AUTH-001 | Registration / login / logout | Implemented | backend endpoints + tests; frontend `src/pages/auth`, browser register/verify/login/sign-out flow |
| CP-AUTH-002 | Password reset and email verification | Implemented | backend endpoints + tests; `/verify-email`, `/forgot-password`, `/reset-password` pages + tests |
| CP-AUTH-007 | Cross-user data isolation | Implemented | progress ownership only from `IUserContext.UserId`; two-learner isolation test in `LearningTests` |
| CP-CUR-001 | Learning path → module → lesson hierarchy | Implemented | embedded `curriculum-{en,tr}.json`; `LearningCatalog`; API/UI; tests |
| CP-CUR-002 | Lesson template (objectives/examples/mistakes/summary) | Implemented | published lessons include objectives, sections, code/tables/callouts, common mistakes, exercises, explanations; validated at startup |
| CP-CUR-009 | Content-validation tooling | Implemented | `LearningCatalog` startup validation + EN/TR parity test in `LearningTests` |
| CP-CUR-011 | Original content | Implemented | original EN/TR lessons authored in `src/CodePilot.Learning/Content` |
| CP-CUR-012 | Content management (draft/review/published/archived) | Partial | published/coming-soon status in embedded catalog; no authoring/review/archive workflow or CMS yet |
| CP-ASMT-003 | Answer evaluation (programmatic where possible) | Partial | server-side single-choice + static code requirement checks; no C# compilation/execution yet (ADR-0004) |
| CP-ASMT-004 | Explanations and plausible distractors | Partial | first two lessons include explanations/distractors; full question bank later |
| CP-TEST-003 | Backend integration tests (real PostgreSQL) | Implemented | `DatabaseIntegrationTests.cs`, `LearningTests.cs`; 101 backend tests passed locally |
| CP-TEST-004 | API and authorization tests | Implemented | `AuthorizationTests`, `AuthorizationPolicyTests`, `UserContextTests`, `LearningTests` (401/403/CSRF/isolation) |
| CP-TEST-005 | Frontend component tests | Implemented | **254 tests across 34 files** (Vitest + Testing Library; Cobalt Studio contrast suite 14 tests / 243 tokens; verified 2026-12-26) |
| CP-TEST-006 | Frontend E2E tests (critical flows) | Partial | real-browser Chromium verification (25 steps + 14 editor follow-up steps; 75 + 12 overflow checks; 10 + 4 axe runs; redesign v1 15 steps + v2/v3/v4 18 steps, 40 overflow checks and 11 axe runs each); automated E2E suite not yet in CI |
| CP-TEST-009 | Content-validation tests | Implemented | catalog structure/parity/published-invariants test in `LearningTests` |
| CP-TEST-011 | CI build/test gates | Implemented | `.github/workflows/ci.yml` |
| CP-TEST-012 | Migration drift check in CI | Implemented | `.github/workflows/ci.yml`; verified locally 2026-12-25 |
| CP-A11Y-001 | WCAG 2.2 AA target | Partial | automated/design-system + new-screen axe scope closed; **manual checks remain open** (see §4); v4 evidence `docs/audit/2026-12-26-ui-redesign-v4-verification.md` |
| CP-A11Y-002 | Keyboard navigation and visible focus | Implemented | global `:focus-visible`; skip link (first Tab → Enter focuses `#main-content`); route focus management; browser verification |
| CP-A11Y-003 | Semantic HTML and ARIA | Implemented | native-first semantics; component + page axe tests; real Chromium axe 0 violations (incl. 11 redesign runs each for v1/v2/v3/v4; `docs/audit/2026-12-25-ui-redesign-verification.md`, `docs/audit/2026-12-25-ui-redesign-v2-verification.md`, `docs/audit/2026-12-26-ui-redesign-v3-verification.md`, `docs/audit/2026-12-26-ui-redesign-v4-verification.md`); hero deck WAI-ARIA tabs + keyboard tests |
| CP-A11Y-004 | Contrast and 44×44 touch targets | Partial | token contrast (incl. ocean/night/sky/cloud fixed surfaces, 14-test `tokens.contrast.test.ts` / 243 tokens) + 4F fixes; new screens and v4 pass real Chromium axe with color-contrast enabled; manual/OS checks and future target-size review remain |
| CP-A11Y-005 | Reduced-motion support | Implemented | `prefers-reduced-motion` rule + animations disabled in indicators/button CSS; GSAP landing motion, Three.js hero scene (voxel C# studio scene in v4) and hero deck auto-rotation skipped/paused under reduced motion (unit + real Chromium v4); explicit pause/play rotation control (WCAG 2.2.2), no new infinite decorative animation in v2/v3/v4 |
| CP-A11Y-006 | Accessible forms and dialogs | Implemented | FormField/FormError/RadioGroup/Checkbox wiring in auth + exercises; Dialog focus tests |
| CP-A11Y-007 | Screen-reader pass | Open | **Not run** — real screen-reader pass outstanding (axe/AX tree are not a substitute) |
| CP-A11Y-008 | Loading / empty / error states | Implemented | components + explicit loading/empty/error/success states across dashboard, curriculum, lesson, auth, profile |
| CP-A11Y-010 | Automated a11y checks (axe) | Implemented | component/showcase/page axe tests; real Chromium axe runs (10 first-slice + 4 editor follow-up) + 11 redesign runs each for v1/v2/v3/v4 (light/dark, EN/TR) 0 violations incl. color contrast |

## 2. M3.10 learner experience — implemented slice

Canonical design: [`ADR-0012`](adr/ADR-0012-learning-experience-and-progress.md),
[`docs/architecture/learning.md`](../architecture/learning.md).
Verification record:
[`docs/audit/2026-12-25-learner-experience-verification.md`](../audit/2026-12-25-learner-experience-verification.md).

- **Backend:** `CodePilot.Learning` module; embedded EN/TR catalog (course
  C# Foundations; published `variables-and-data-types` and
  `operators-and-expressions`; coming-soon `conditionals`, `loops`);
  `lesson_progress` table + `AddLessonProgress` migration; learner-only
  `/api/v1/learning/*` endpoints with CSRF-protected mutations; static exercise
  checks (no execution).
- **Frontend:** dependency-free router; API client with CSRF/401 handling;
  `AuthProvider`; landing, login, register, verify-email (resend), forgot/reset
  password; learner shell with skip link + static responsive header + account
  menu; dashboard, learning path, lesson page with exercises, profile/not-found.
  Exercise **code editor** (`CodeEditor`): highlighted overlay, line numbers,
  template toolbar, filtered C# autocomplete (`Ctrl+Space`, arrows, Enter/Tab,
  Escape) and live **Next value** box.
- **Content:** two complete original C# lessons in EN + TR (objectives, 5
  sections each, code examples, tables, callouts, common mistakes, 2 exercises
  each with explanations); localized `templates` on code exercises validated by
  `LearningCatalog`; Turkish copy reviewed and corrected after owner testing;
  coming-soon lessons ship metadata only.
- **Security:** identity only from validated cookie claims; learner role exact
  policy; progress filtered by user id; answer keys/patterns never sent to the
  client; mutations require antiforgery token.
- **Honest limit:** code exercises use static structural checks and the UI says
  code is not executed; real execution remains the isolated execution milestone
  (ADR-0004).

## 3. M39-4F audit results (canonical record)

Canonical record:
[`docs/audit/2026-12-24-m39-4f-a11y-audit.md`](../audit/2026-12-24-m39-4f-a11y-audit.md).

| ID | Result | Commit / note |
|---|---|---|
| M39-4F-001 | PASS | `52ac29a` — control-border non-text contrast |
| M39-4F-002 | PASS | `0bb8bfe` — keyboard-accessible CodeText |
| M39-4F-003 | PASS | `22bdbd5` — decorative icon names |
| M39-4F-004 | PASS | `ae24a88` — showcase main landmark (dev-only) |
| M39-4F-005 | PASS | `838a411` — C+ reserved 44×44 touch targets |
| M39-4F-006 | PASS | `fec01a4` — brand monogram contrast (light) |
| M39-4F-007 | PASS | `c7e2188` — responsive wrapping tabs |
| M39-4F-008 | N/A → **re-opened & implemented** | Trigger fired with repeated shell nav; skip link added and keyboard-tested (2026-12-25) |
| M39-4F-009 | N/A (justified) | No sticky/fixed product header; re-open if one is added |

## 4. Open manual validations (not closed)

Real screen-reader pass (`CP-A11Y-007`, Open) · real OS text scaling / 200% zoom
& reflow · real Windows forced-colors / High Contrast · long translations / real
content density · future product screens · WebKit Dialog Escape focus-restore
observation (separate item).

## 5. M3.9 i18n (EN + TR) — implementation evidence

- Locale catalogues: `src/CodePilot.Web/src/i18n/locales/{en,tr}/{common,forms,errors,app,auth,learning}.json`
  (2 locales × 6 namespaces = 12 files); `npm run i18n:check` passes.
- Locale provider, race-safe switching and the app-layer `LanguageSwitcher`
  (`src/i18n/`, `src/app/LanguageSwitcher.tsx`); public and learner shells
  localized via `react-i18next`.
- Applied in commits `9d13eae`, `b2215c4`, `18b94f9`, `bade2dc`, `99a3b00` and
  extended with `auth`/`learning` namespaces in M3.10.

## 6. Governance foundation — Phase 0 records (retained)

| ID | Item | Status | Evidence |
|---|---|---|---|
| CP-GOV-001 | Documentation index maintained | Implemented | `docs/README.md` |
| CP-GOV-002 | AGENTS.md constitution is binding | Implemented | `AGENTS.md` |
| CP-GOV-003 | OpenCode configuration verified | Implemented | `opencode.jsonc` (schema; v2.5.0) |
| CP-GOV-004 | Quality Gates defined | Implemented | `docs/engineering/QUALITY-GATES.md` |
| CP-GOV-005 | Phase Gates defined | Implemented | `docs/engineering/PHASE-GATES.md` |
| CP-GOV-006 | Regression Guard protocol | Implemented | `AGENTS.md` §6.1; `docs/engineering/REGRESSION-GUARD.md` |
| CP-GOV-007 | ADR system | Implemented | `docs/engineering/adr/README.md`, `TEMPLATE.md` |
| CP-GOV-008 | Change templates | Implemented | `docs/templates/*` |
| CP-GOV-009 | Checklist with stable IDs | Implemented | `docs/engineering/MASTER-CHECKLIST.md` |
| CP-GOV-010 | Generated status + consistency validation | Implemented | `scripts/checklist/generate-status.mjs` |
| CP-GOV-011 | CI documentation checks | Implemented | `.github/workflows/docs-check.yml` |
| CP-GOV-012 | AI development environment documented | Implemented | `docs/development/AI_DEVELOPMENT_ENVIRONMENT.md` |
| CP-GOV-013 | Security tooling documented | Implemented | `docs/development/SECURITY_TOOLING.md` |
| CP-GOV-014 | Skills catalog maintained | Implemented | `docs/development/SKILLS_CATALOG.md` |
| CP-GOV-015 | Resumable project status | Implemented | `PROJECT_STATUS.md` |

## 7. Other domains / later phases

Other domains (`PRD`, `BE`, `DB`, `ARCH`, `AI`, `IDE`, `EXEC`, `PERF`, `OPS`,
etc.) are tracked in the generated matrix
[`MASTER-CHECKLIST-STATUS.md`](MASTER-CHECKLIST-STATUS.md). Later-phase
capabilities (`EXEC`, `AI` implementation, `PERF`, `OPS`) remain deferred per
[`PHASE-GATES.md`](PHASE-GATES.md).

## Rules

- No `Implemented` without evidence.
- Every new feature updates at least one ID or an ADR.
- A `FAIL` gate blocks the next phase.
- N/A findings are recorded with justification and re-open conditions in the
  canonical audit report; no new checklist IDs are created for them.
