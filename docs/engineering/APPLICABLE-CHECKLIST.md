# Applicable Checklist

> The current-scope subset of [`MASTER-CHECKLIST.md`](MASTER-CHECKLIST.md), with
> status and evidence. The full generated matrix is
> [`MASTER-CHECKLIST-STATUS.md`](MASTER-CHECKLIST-STATUS.md).

**Last updated:** 2026-12-24
**Scope:** Phase 1 — Core foundation (current): design system, application shell,
M3.9 i18n (EN + TR) and the M39-4F visual & accessibility audit. Phase 0 governance
records are retained in §4.

Statuses follow [`checklist.manifest.json`](checklist.manifest.json);
`Implemented` requires evidence. `Partial`/`Open` items list what remains. Master
checklist IDs are permanent and unchanged.

## Status summary (current scope)

| Status | Count |
|---|---:|
| Implemented | 12 |
| Partial | 3 |
| Open | 1 |
| N/A | 0 |

## 1. Current-scope items (frontend / i18n / accessibility)

| ID | Item | Status | Evidence / remaining |
|---|---|---|---|
| CP-FE-001 | React + TypeScript (strict) | Implemented | `src/CodePilot.Web/package.json`; `tsconfig.json` |
| CP-FE-002 | No `any` without justification | Implemented | strict `tsconfig.json`; ESLint; no `any` in `src` |
| CP-FE-003 | Component architecture and design-system usage | Implemented | `src/components`, `design-tokens`, `theme`; `docs/architecture/frontend-design-system.md`; ADR-0011 |
| CP-FE-009 | Light / dark / system theming | Implemented | `src/theme` (ThemeProvider, ThemeToggle, pre-paint script); `tests/theme.test.tsx`; ADR-0011 |
| CP-FE-011 | Responsive layouts (desktop/tablet/mobile) | Partial | Design system + shell verified at 320/375/768/1024/1440 (0 px overflow; multi-engine in the 4F audit); product screens later |
| CP-TEST-005 | Frontend component tests | Implemented | **Frontend:** 186 tests across 26 files (Vitest + Testing Library; verified 2026-12-24) |
| CP-TEST-011 | CI build/test gates | Implemented | `.github/workflows/ci.yml` |
| CP-A11Y-001 | WCAG 2.2 AA target | Partial | 4F audit closed the automated/design-system scope; manual checks open (see §2) |
| CP-A11Y-002 | Keyboard navigation and visible focus | Implemented | Global `:focus-visible` ring; keyboard tests; 4F audit (008/009 N/A with re-open conditions) |
| CP-A11Y-003 | Semantic HTML and ARIA | Implemented | Native-first semantics; axe (`src/components/a11y.test.tsx`); 4F audit (showcase main landmark) |
| CP-A11Y-004 | Contrast and 44×44 touch targets | Partial | M39-4F-001/005/006/007 fixes + C+ policy (icon-only controls); product screens and future target-size review remain; text buttons/links/form fields are outside the 44px icon-control scope |
| CP-A11Y-005 | Reduced-motion support | Implemented | `prefers-reduced-motion` rule (`styles/global.css`) + animations disabled in indicators/button CSS |
| CP-A11Y-006 | Accessible forms and dialogs | Implemented | FormField/FormError wiring + Dialog focus trap/Escape/focus restore tests |
| CP-A11Y-007 | Screen-reader pass | Open | **Not run** — real screen-reader pass outstanding (axe/AX tree are not a substitute) |
| CP-A11Y-008 | Loading / empty / error states | Implemented | Spinner/Skeleton/EmptyState/Alert + Progress tests |
| CP-A11Y-010 | Automated a11y checks (axe) | Implemented | axe in `components/a11y.test.tsx` and `showcase.test.tsx` (light + dark); 4F audit 3 engines, 0 violations |

## 2. M39-4F audit results (summary — canonical record linked)

Canonical record: [`docs/audit/2026-12-24-m39-4f-a11y-audit.md`](../audit/2026-12-24-m39-4f-a11y-audit.md).

| ID | Result | Commit / note |
|---|---|---|
| M39-4F-001 | PASS | `52ac29a` — control-border non-text contrast |
| M39-4F-002 | PASS | `0bb8bfe` — keyboard-accessible CodeText |
| M39-4F-003 | PASS | `22bdbd5` — decorative icon names |
| M39-4F-004 | PASS | `ae24a88` — showcase main landmark (dev-only) |
| M39-4F-005 | PASS | `838a411` — C+ reserved 44×44 touch targets |
| M39-4F-006 | PASS | `fec01a4` — brand monogram contrast (light) |
| M39-4F-007 | PASS | `c7e2188` — responsive wrapping tabs |
| M39-4F-008 | N/A (justified) | Skip link: no repeated navigation/content blocks in the current shell; re-open when repeated header/nav/sidebar/breadcrumb/toolbar blocks appear across views |
| M39-4F-009 | N/A (justified) | Sticky header & focus obstruction: no sticky/fixed elements in the product shell; re-open when sticky/fixed header/topbar/sidebar/bottom-nav/toolbar or fixed overlay is added |

**Open manual validations (not closed by 4F):** real screen-reader pass
(`CP-A11Y-007`, Open); real OS text scaling / 200% zoom & reflow; real Windows
forced-colors / High Contrast; long translations / real content density; future
product screens; WebKit Dialog Escape focus-restore observation (separate item).

## 3. M3.9 i18n (EN + TR) — implementation evidence

- Locale catalogues: `src/CodePilot.Web/src/i18n/locales/{en,tr}/{app,common,errors,forms}.json`
  (2 locales × 4 namespaces = 8 files); `npm run i18n:check` passes.
- Locale provider, race-safe switching and the app-layer `LanguageSwitcher`
  (`src/i18n/`, `src/app/LanguageSwitcher.tsx`); shell localized via `react-i18next`.
- Applied in commits `9d13eae`, `b2215c4`, `18b94f9`, `bade2dc`, `99a3b00`.
- This is the **i18n feature implementation**; the M39-4G documentation work does
  not change checklist statuses for i18n items.

## 4. Governance foundation — Phase 0 records (retained)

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

## 5. Other domains / later phases

Other Phase 1 domains (`PRD`, `ARCH`, `BE`, `DB`, `AUTH`, `TEST` backend) are
tracked in the generated matrix [`MASTER-CHECKLIST-STATUS.md`](MASTER-CHECKLIST-STATUS.md).
Later-phase domains (`CUR`, `ASMT`, `IDE`, `EXEC`, `AI`, `PERF`, `OPS`) remain
deferred per [`PHASE-GATES.md`](PHASE-GATES.md).

## Rules

- No `Implemented` without evidence.
- Every new feature updates at least one ID or an ADR.
- A `FAIL` gate blocks the next phase.
- N/A findings are recorded with justification and re-open conditions in the
  canonical audit report; no new checklist IDs are created for them.
