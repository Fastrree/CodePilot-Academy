# UI Redesign v4 Verification — Cobalt Studio (2026-12-26)

**Scope:** frontend visual redesign v4 on `main` (owner rejected v3 `78feb1f`):
"Cobalt Studio" visual world — ice-blue studio canvas, white rounded surfaces,
royal-blue ocean panels, deep-navy night terminals, brand-sky sheets and a
cloud sheet — applied to the landing experience, every component-library CSS
module (`src/components/**`), all shells/pages and the auth showcase.

**Related:** ADR-0016 (supersedes the visual language of ADR-0015/0014/0013;
their motion, reduced-motion, pause/play and static-check constraints remain in
force), ADR-0012 (non-sticky headers / M39-4F-009 unchanged),
`docs/architecture/frontend-design-system.md`.
**Environment:** Windows, Node v24.13.0, .NET 10.0.401; dev PostgreSQL on
127.0.0.1:55432, API on :5080, Vite on :5173; Chromium 1254 (SwiftShader, no
physical GPU benchmarks).

## 1. Token and i18n gates

| Gate | Result |
|---|---|
| `npm run tokens:build` | Wrote `tokens.generated.css` (243 tokens; was 228) |
| `npm run tokens:check` | Token drift check OK — 243 tokens match `tokens.ts` |
| `npm run i18n:check` | OK — 2 locales × 6 namespaces = 12 files; keys, placeholders, plurals valid |
| `rg "color-(blueprint\|highlight\|paper\|ink)" src/ --glob "!*.generated.css"` | 0 remaining references |

Contrast suite (`tokens.contrast.test.ts`, 14 tests): light and dark semantic
text pairs, primary contrast, focus ring, fixed groups (ocean text/code,
night text/code, sky text, cloud text), selection pairs and brand-navy on
brand-blue assertions pass. Fixed groups are identical in light and dark.

## 2. Frontend gates

| Command | Result |
|---|---|
| `npm run typecheck` | `tsc --noEmit` clean |
| `npm run lint` | `eslint .` clean |
| `npm test -- --maxWorkers=2` | **254 passed, 34 files** (was 251 / 34; contrast suite rewritten with 14 tests; landing/auth tests updated to v4 copy) |
| `npm run build` | Success; `index-DF5ajqUn.css` 126.77 kB (gzip 24.41 kB), `index-Bl54zJm9.js` 414.79 kB (gzip 123.34 kB), `three.module-ChEA-CLU.js` 753.95 kB (gzip 190.59 kB, lazy) |

## 3. Component-library renewal

All 19 CSS modules under `src/CodePilot.Web/src/components/**` were rewritten
to the Cobalt Studio radius/surface/shadow scale with the new semantic and
fixed palettes: `ui/{button,link}`, `forms/{input,select,choice,switch,field}`,
`feedback/{alert,badge,empty-state,indicators}`, `navigation/{breadcrumb,pagination,tabs}`,
`overlays/{dialog,dropdown-menu,tooltip}`, `typography`, `layout`. No component
CSS module or `src/theme/**` file imports i18n/`useTranslation`; no raw hex
values exist outside `tokens.ts` (verified by ripgrep). Shells and pages
(`PublicLayout`, `AppShell`, `Auth`, `DashboardPage`, `CurriculumPage`,
`LessonPage`, `ProfilePage`, `NotFoundPage`, `ExerciseCard`, `CodeEditor`,
`ThemeToggle`, `App`, `showcase`) were restyled in the same pass; the
dashboard/curriculum/step eyebrow `<p>` kickers were removed.

## 4. Real-browser verification (Playwright + axe-core)

Script: `%TEMP%\opencode\pw\verify-ui-redesign.js` (Chromium headless,
SwiftShader). Raw record: `%TEMP%\opencode\ui-redesign-verification.json`.

| Check | Result |
|---|---|
| Steps completed | 18 (no failures) |
| Overflow checks at 320 / 375 / 768 / 1024 / 1440 | 40 checks, **0 failures** (landing EN+TR, login, dashboard, curriculum EN+TR, lesson, profile) |
| axe-core runs (light/dark, EN/TR) | 11 runs, **0 violations** (including color-contrast on rendered pages) |
| Page errors | 0 |
| Hero deck | Path / Editor / Check tabs switch panels; manual selection stops rotation (play control shown); static-check honesty note visible |
| Hero Three.js canvas | Ready at 1440 viewport (835×895 backing buffer); fonts Space Grotesk (h1 77.76 px) and Manrope (body) applied; JetBrains Mono loaded |
| Scroll reveals | 18 reveal elements; 0 hidden before scroll/after full scroll |
| Steps showcase | Scrolling to step 2 activated the `practice` console layer |
| Reduced motion | No canvas created; 18 reveals all visible; rotation starts paused and the Path tab stays selected for 6 s |
| Console output | 10 expected 401 responses for anonymous `/me` probes (0 page errors; summary `consoleErrors: 10`, `failures: []`, `pageErrors: []`) |

Screenshots: `%TEMP%\opencode\shots-ui\01…14` (landing EN light/dark, landing
375, landing TR, login, register, dashboard light/dark, curriculum EN/TR,
lesson light/dark, profile, reduced motion) plus `v4-hero-1440.png` and
`v4-hero-1024.png`.

## 5. Known limits (unchanged from earlier audits)

- Manual validations remain open: real screen-reader pass (`CP-A11Y-007`), OS
  200% text scaling/zoom/reflow, real Windows forced-colors/High Contrast,
  long-translation review, Firefox/WebKit coverage and automated E2E in CI.
- Chromium ran with SwiftShader software GL; no physical GPU performance was
  measured.
- Exercises remain static structural checks; copy explicitly states they do not
  compile or run C# yet.
- Backend, database schema, migrations and API contracts were not touched in
  this change.
