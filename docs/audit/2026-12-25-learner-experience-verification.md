# First Learner Experience — Verification Record (2026-12-25)

**Scope:** M3.10 — first learner experience vertical slice (public/auth screens,
learner shell, dashboard, learning path, two published C# lessons in EN/TR,
static exercises, persistent per-user progress, profile/sign-out).
**Canonical design:** ADR-0012, `docs/architecture/learning.md`.
**Not a substitute for:** manual accessibility validations listed in
`docs/audit/2026-12-24-m39-4f-a11y-audit.md` §E (real screen reader, OS text
scaling / 200% zoom / reflow, real Windows forced-colors, real content density).

## Automated verification (real command output)

| Check | Command | Result |
|---|---|---|
| Backend build + tests | `dotnet test CodePilot.sln -c Release` with isolated PostgreSQL 18 (`codepilot_dev`) and .NET SDK **10.0.401** (temporary local install matching `global.json`) | **101 passed, 0 failed, 0 skipped** (92 baseline + 9 `LearningTests`) |
| Migration drift | `dotnet ef migrations has-pending-model-changes --project src/CodePilot.Database` | clean — no pending model changes |
| Migration apply | `dotnet ef database update --project src/CodePilot.Database` | applied (`AddLessonProgress`) on PostgreSQL |
| Frontend tests | `npm test` (`src/CodePilot.Web`) | **230 passed, 32 files** (186 baseline + 44 new) |
| Typecheck / lint | `npm run typecheck`, `npm run lint` | clean |
| Tokens / i18n | `npm run tokens:check`, `npm run i18n:check` | 176 tokens in sync; 2 locales × 6 namespaces = 12 files OK |
| Production build | `npm run build` | success; showcase remains dev-only |
| Repo checks | checklist verify/generate-status --check, opencode validate-config, architecture check-dependencies, docs check-links | all OK |

> Frontend and backend counts are separate suites and are never combined.
> Local backend verification used the exact SDK required by `global.json`
> (10.0.401) installed under the temp directory; `global.json` was not changed.

## Real-browser verification (Chromium headless, `en-US` locale)

One continuous browser session against the local API (`http://localhost:5080`,
Development, real PostgreSQL) and Vite dev server (`http://localhost:5173`):

1. Landing page (light + dark): rendered, axe clean, overflow checked.
2. Registered a new account through the UI; confirmation link read from the
   Development log-only email sender; opened the link; **Email confirmed**.
3. Signed in through the UI; dashboard loaded with 0/2 progress and start CTA.
4. Opened **Variables and Data Types**; content, code blocks, table, common
   mistakes, objectives and exercises rendered; view recorded.
5. Single-choice exercise (`decimal`) → **Correct** (server-checked).
6. Code exercise (four declarations) → **Correct** with 4/4 requirements met
   (static check; UI states code is not executed).
7. Marked lesson complete → success state; next-lesson CTA shown.
8. Learning path showed **1 of 2 published lessons completed** and completed
   badge; coming-soon lessons are not links.
9. Reloaded `/app`: progress persisted (1 of 2); continue card pointed to
   **Operators and Expressions**; opened it.
10. Switched language to Turkish: UI and lesson content switched
    (`Operatörler ve İfadeler`, `Aritmetik operatörler`), overflow checked.
11. Dark theme applied on lesson; axe checked; switched back to light.
12. Skip link: first Tab focused the visible skip link; Enter moved focus to
    `<main id="main-content">` and set `#main-content`.
13. Profile showed account details and learning summary (1 of 2, 50%); signed
    out and returned to landing.
14. Responsive matrix: dashboard, curriculum, lesson, profile (authenticated)
    and landing, login, register (anonymous) at 320/375/768/1024/1440.

**Results:** 25 verification steps; **75 overflow checks, 0 horizontal
overflows**; **10 axe runs (light/dark, EN/TR, public + learner pages), 0
violations** (color-contrast enabled in real Chromium); **0 page errors**; the
only console messages were expected `401` responses from the initial
`/api/v1/auth/me` probe while anonymous. Screenshots were captured locally
(temp directory) and are not committed.

## Accessibility trigger status after this slice

- **M39-4F-008 (skip link):** re-open trigger fired because repeated header/nav
  blocks now exist across product pages. **Implemented and keyboard-tested** —
  skip link is the first focusable element in both `PublicLayout` and
  `AppShell`, becomes visible on focus and moves focus to `#main-content`.
- **M39-4F-009 (sticky/fixed focus obstruction):** **still justified N/A** —
  the product header is static; no sticky/fixed header, sidebar, bottom nav or
  fixed overlay was added to the product shell. The skip link is absolutely
  positioned only while focused and is not a persistent obstruction. The
  documented re-open condition remains in force.
- **Open manual validations remain open:** real screen-reader pass
  (`CP-A11Y-007`), real OS text scaling / 200% zoom / reflow, real Windows
  forced-colors / High Contrast, long translations / real content density,
  future product screens, and the separate WebKit Dialog Escape focus-restore
  observation.

## Known limits of this verification

- Browser verification ran in Chromium only (the M39-4F multi-engine audit
  covered the design system/shell; new screens were not re-run in Firefox/WebKit
  for this slice).
- Static code exercises check required structure; they do not compile or run C#.
- The verification script lives outside the repository (temporary tooling); an
  automated E2E suite in CI remains future work (`CP-TEST-006`).
