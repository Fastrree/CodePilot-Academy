# Project Status

> **Resumable status file.** Read this first after any context limit or
> interruption. Keep it accurate: never mark work complete without evidence
> (`AGENTS.md` §3).

- **Product:** CodePilot Academy
- **Repository:** `codepilot-academy`
- **Current phase:** Phase 1 — Core foundation
- **Current milestone:** **M3.9 — i18n (EN + TR) architecture** — 4A–4F implemented
  and pushed; **4G documentation updates applied in the working tree** (pending
  review/commit)
- **Last updated:** 2026-12-24
- **HEAD / origin/main:** `c7e2188`

---

## Milestone 3 — Authentication, API & Frontend Foundations

| Step | Scope | Status |
|---|---|---|
| M3.1–M3.7 | Identity, API foundations, cookie auth, email flows, hardening, authorization | Done |
| M3.8 | Design system & frontend UI foundation | Done |
| M3.9 | i18n (EN + TR) architecture + M39-4F visual/a11y audit | 4A–4E Done; 4F audit closed; 4G documentation applied (pending commit) |

### M3.9 — sub-phases

- **4A–4E (i18n):** locale catalogues `src/CodePilot.Web/src/i18n/locales/{en,tr}/{app,common,errors,forms}.json`
  (2 locales × 4 namespaces), `LocaleProvider` with race-safe locale switching,
  app-layer `LanguageSwitcher`, localized app shell (`react-i18next`), and
  `npm run i18n:check` catalogue validation enforced in CI. Pushed in `9d13eae`,
  `b2215c4`, `18b94f9`, `bade2dc`, `99a3b00` (and earlier 4a–4b commits).
- **4F (visual & accessibility audit):** canonical record
  [`docs/audit/2026-12-24-m39-4f-a11y-audit.md`](docs/audit/2026-12-24-m39-4f-a11y-audit.md).
  - M39-4F-001–007 **PASS** (control border contrast `52ac29a`, CodeText keyboard
    `0bb8bfe`, icon accessible names `22bdbd5`, showcase main landmark `ae24a88`,
    C+ reserved 44×44 touch targets `838a411`, brand monogram contrast `fec01a4`,
    responsive tabs `c7e2188`).
  - M39-4F-008 (skip link) and M39-4F-009 (sticky header focus obstruction) are
    **justified N/A** for the current shell, with re-open conditions in the audit
    report and `QUALITY-GATES.md` / `REGRESSION-GUARD.md`.
- **4G (documentation):** 4F results recorded in `docs/audit/` and indexed;
  `checklist.manifest.json` updated and `MASTER-CHECKLIST-STATUS.md` regenerated;
  `QUALITY-GATES.md` and `REGRESSION-GUARD.md` accessibility re-open triggers
  added; `frontend-design-system.md`, `APPLICABLE-CHECKLIST.md`, `PROJECT_STATUS.md`
  and `ROADMAP.md` aligned with the real state. **Uncommitted — awaiting owner
  review/commit.**

### M3.8 — Design system (foundation)

- **Single token source:** `src/CodePilot.Web/src/design-tokens/tokens.ts`
  (**176 tokens** — verified via `npm run tokens:check`), generated into
  `tokens.generated.css` by `scripts/generate-css-tokens.mjs`; drift is rejected
  locally and in CI. ADR-0011.
- **Theming:** light / dark / system via `ThemeProvider` + `data-theme` +
  `color-scheme`, persisted in `localStorage`, applied pre-paint by an inline
  script in `index.html` (no flash); storage/matchMedia failures never block the
  app.
- **Component library (33 components):** layout, typography, actions, forms,
  feedback, overlays, navigation — CSS Modules, token-based, strict TypeScript,
  native-first a11y.
- **Accessibility:** axe-core over component compositions + showcase (light/dark);
  token contrast asserted (≥4.5:1 text, ≥3:1 focus and control-border non-text);
  keyboard + dialog focus tests; 4F audit added multi-engine real-browser
  measurements (Chromium/Firefox/WebKit). **Manual checks remain open** (see
  "Open items").
- **Responsive:** real-browser checks at 320/375/768/1024/1440 — **0 px horizontal
  overflow**; tabs wrap instead of scrolling horizontally (M39-4F-007).
- **Showcase:** development-only (`?showcase`, `import.meta.env.DEV`); the
  production bundle contains no showcase code or showcase-only CSS (verified by
  inspecting `dist/`).
- **Dev-only deps:** `axe-core` (MPL-2.0) and `@testing-library/user-event` (MIT) —
  devDependencies only (runtime `dependencies` unchanged: react, react-dom).

### Verified commands (real results)

| Command | Result |
|---|---|
| `npm run typecheck` (frontend, strict) | clean |
| `npm run lint` | clean |
| `npm run tokens:check` | in sync (**176 tokens**) — verified 2026-12-24 |
| `npm run i18n:check` | OK — 2 locales × 4 namespaces = 8 files |
| `npm test` (frontend) | **186 passed, 26 files** — verified 2026-12-24 |
| `npm run build` | success; no showcase code |
| Chromium/Firefox/WebKit checks (320/375/768/1024/1440, light/dark) | 0 px horizontal overflow; 4F measurements pass |
| `dotnet build CodePilot.sln -c Release` | last recorded: 0 warnings, 0 errors (2026-12-13) |
| `dotnet test CodePilot.sln -c Release` (isolated PostgreSQL) | **92 passed, 0 skipped** — last recorded local run (2026-12-11); CI `backend` job **success** on `c7e2188` |
| CI on `c7e2188` | `ci` (backend + frontend) **success**; `docs-check` **success** |
| repo checks (links / checklist / config / architecture) | all OK |

> Scope rule: frontend counts (186 tests / 26 files) and backend counts (92 tests)
> are separate suites and are never combined into a single total.
>
> Environment note (2026-12-24): a local `dotnet test` re-run was **not possible**
> because `global.json` requires .NET SDK 10.0.401 while only 8.0.427 / 10.0.204 /
> 11.0.101 are installed; the backend suite is green in CI on `c7e2188`. No
> `global.json` change was made.

## How to resume

1. Read `AGENTS.md`, then `docs/README.md`.
2. Read `docs/audit/2026-12-24-m39-4f-a11y-audit.md`,
   `docs/architecture/frontend-design-system.md`, ADR-0011,
   `docs/architecture/authorization.md`, `authentication.md`, `identity.md`, `api.md`.
3. Run the gates: frontend `npm run tokens:check && npm run typecheck && npm run lint &&
   npm test && npm run build`; `npm run i18n:check`; backend build/test; repo checks.

## Open items / known limitations

- **M39-4G documentation updates are uncommitted** — review and commit require
  owner approval.
- **Manual accessibility validations remain open** (not closed by M39-4F):
  real screen-reader pass (`CP-A11Y-007`, Open), real OS text scaling / 200%
  zoom & reflow, real Windows forced-colors / High Contrast, long translations /
  real content density, future product screens.
- **Conditional follow-ups:** skip link (M39-4F-008) when repeated navigation /
  content blocks are added; focus-obstruction test (M39-4F-009) when sticky/fixed
  elements are added — see `QUALITY-GATES.md` and `REGRESSION-GUARD.md`.
- **Separate observation:** WebKit restores focus to `BODY` (not the trigger)
  after closing the Dialog with Escape; Chromium/Firefox restore to the trigger.
  Tracked separately from M39-4F-009.
- **No product screens yet** — design system, shell and showcase only (no login UI,
  dashboard, lessons, Monaco, AI chat, or backend integration).
- **Theming requires JavaScript** for the pre-paint decision (no-JS → light theme).
- **Deployment-dependent (unchanged):** real email provider, HTTPS, Data
  Protection key persistence, trusted proxy — not production-ready.
- **Local env notes:** a stale `MSBuildSDKsPath` breaks `.NET` builds; backend DB
  suite needs a PostgreSQL instance (`CODEPILOT_TEST_POSTGRES`); the harness sets
  `BASE_URL` (do not use that name in scripts).

## Next step

Await owner review/approval to commit the M39-4G documentation changes, then the
next milestone/step as explicitly approved. Do not start M39-4H or any further
work without approval.
