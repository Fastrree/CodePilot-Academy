# UI Redesign v2 Verification — Interactive Flight Deck (2026-12-25)

**Scope:** Flight Deck v2 upgrade on top of ADR-0013: interactive `HeroDeck`
cockpit preview (WAI-ARIA tabs + pause/play rotation), upgraded Three.js
`HeroCompass` scene, asymmetric bento features with decorative vignettes, static
token strip, scroll-driven `StepsShowcase` lesson console, kinetic "Learn. Build.
Master." band, closing CTA polish, split-screen auth showcase and dashboard
polish.
**Related:** ADR-0014, ADR-0013 (foundation, unchanged), ADR-0011,
`docs/architecture/frontend-design-system.md`.
**Environment:** Windows, Node v24.13.0, local API (`http://localhost:5080`,
PostgreSQL dev database), Vite dev server (`http://localhost:5173`), Chromium
from Playwright 1.57 (`chromium-1254`) headless with SwiftShader WebGL, demo
account `demo@codepilot.local`.

> Scope rule: frontend and backend suites are reported separately and never
> combined. Backend code was not changed in this work.

## 1. Frontend gates (verified)

| Command | Result |
|---|---|
| `npm run tokens:check` | OK — `tokens.generated.css` matches `tokens.ts` (**207 tokens**; was 202) |
| `npm run i18n:check` | OK — 2 locales × 6 namespaces = 12 files; new deck/bento/steps/auth-showcase copy present in EN and TR |
| `npm run typecheck` | clean (strict TypeScript) |
| `npm run lint` | clean (ESLint) |
| `npm test` | **248 passed, 34 files** (was 245 / 34; +2 `HeroDeck` interaction tests, +1 auth showcase test, plus additive bento/scroll-cue assertions) |
| `npm run build` | success (`✓ built in 707ms`) |

New/updated tests of interest:

- `src/pages/landing/landing-experience.test.tsx` — landing renders the bento
  feature headings, hero deck tabs and scroll-cue anchor; `HeroDeck` switches
  panels by click and keyboard (`End`/arrows), keeps inactive panels `hidden`,
  shows "Static check only — nothing runs on a server yet.", starts paused under
  reduced motion with a play control, auto-advances only while rotation is on,
  pauses via the toggle, and resumes when play is pressed even though focus stays
  on the control.
- `src/pages/auth/auth-pages.test.tsx` — login screen renders the split-screen
  showcase copy beside the single `h1` form heading.
- Existing role/name/text assertions (h1, "2 modules · 4 lessons",
  "Start with C# Foundations", "Everything you need to start", "Read, type,
  check — then take off.", "Ready for takeoff?", static-check honesty copy,
  dashboard/curriculum/lesson/auth headings, skip link, theme group, language
  combobox) still pass **unmodified**.

## 2. Production bundle observations

- Entry JS `index-*.js` **415.02 kB (123.68 kB gzip)**; CSS **123.41 kB
  (23.76 kB gzip)** (v1: 382.11 kB / 115.13 kB gzip and 85.36 kB / 18.28 kB gzip).
  Growth comes from `HeroDeck`, `BentoVisuals`, `StepsShowcase` and their styles.
- Lazy chunks unchanged in size: `three.module-*.js` 753.95 kB (190.59 kB gzip),
  `gsap-*.js` 70.35 kB (27.57 kB gzip), `ScrollTrigger-*.js` 42.83 kB
  (17.56 kB gzip).
- Self-hosted `woff2` font assets from `@fontsource-variable` packages (Space
  Grotesk, Manrope, JetBrains Mono; latin + latin-ext).
- Vite still reports `Some chunks are larger than 500 kB` for the lazy Three.js
  chunk and the pre-existing `INEFFECTIVE_DYNAMIC_IMPORT` locale warnings.
  Neither blocks the entry bundle; Three.js is only fetched after the
  reduced-motion check passes.
- No showcase code in the production bundle.

## 3. Real-browser verification (Chromium + axe-core)

Script: temporary `%TEMP%\opencode\pw\verify-ui-redesign.js`; raw result JSON at
`%TEMP%\opencode\ui-redesign-verification.json`; screenshots at
`%TEMP%\opencode\shots-ui\` (both kept outside the repository). Additional
component close-ups (`20-deck-plan.png` … `23-steps-practice.png`) were captured
for manual review.

**Summary:** 18 steps · 40 overflow checks · **0 overflow failures** · 11 axe
runs · **0 violations** · 0 failures · 0 page errors · 10 console errors, all
expected `401 Unauthorized` responses from `GET /api/v1/auth/me` while anonymous
(not application errors).

### New interactive checks

- **Hero deck:** clicking Editor shows "Editor preview"; clicking Check shows the
  static-check panel and "Static check only — nothing runs on a server yet.";
  after manual tab selection the control offers "Play preview rotation" (manual
  choice stops auto-rotation); returning to Flight plan restores "Start with C#
  Foundations".
- **Steps showcase:** scrolling step 02 into the viewport activates the
  `practice` console layer (`STEPS_ACTIVE practice`).
- **Reduced motion:** rotation starts paused ("Play preview rotation" visible)
  and the Flight plan tab stays selected for 6 s; no Three.js canvas is created;
  all reveal elements remain visible.

### Landing motion and typography measurements

- `h1` computed font: `"Space Grotesk Variable", …` at **80 px** desktop (v1:
  64 px); body: `"Manrope Variable", …`; mono labels/code: JetBrains Mono
  Variable.
- Hero canvas present and `data-ready="true"` (**864×864** backing size; v1:
  768×768); loaded resources included `three.js`, `gsap.js`, `ScrollTrigger`
  and the font files (TR loaded the Space Grotesk latin-ext subset).
- **19** reveal-marked elements (v1: 15): 0 hidden at rest and 0 hidden after
  scrolling through the page.
- Reduced-motion context (`prefers-reduced-motion: reduce`): no canvas,
  19 reveal elements all visible (`stillHidden: 0`).

### Pages and themes exercised

| Page | Languages / themes checked | Overflow widths | Axe |
|---|---|---|---|
| Landing (`/`) | EN light, EN dark, TR light, reduced-motion EN | 320/375/768/1024/1440 (EN + TR) | 3 runs, 0 violations |
| Login / Register | EN light | 320/375/768/1024/1440 (login) | 2 runs, 0 violations |
| Dashboard (`/app`) | EN light, EN dark | 320/375/768/1024/1440 | 2 runs, 0 violations |
| Curriculum (`/app/learn`) | EN light, TR light | 320/375/768/1024/1440 (EN + TR) | 1 run, 0 violations |
| Lesson (`/app/learn/variables-and-data-types`) | EN light, EN dark | 320/375/768/1024/1440 | 2 runs, 0 violations |
| Profile (`/app/profile`) | EN light | 320/375/768/1024/1440 | 1 run, 0 violations |

Screenshots reviewed manually (landing desktop/mobile/dark/TR, deck plan/editor/
check close-ups, steps showcase with practice active, login split-screen,
dashboard light) to confirm layout, typography hierarchy, dark-panel contrast,
responsive stacking and EN/TR glyph coverage.

### Issues caught and fixed during this verification

- **Step activation on wide viewports:** the first `StepsShowcase` observer used
  percentage `rootMargin` values; in Chromium percentage root margins resolve
  against the root width, so the activation band did not behave as intended and
  the practice step was not highlighted. Replaced with a 1px pixel scan line
  (45% viewport height) and re-verified in Chromium (`STEPS_ACTIVE practice`).
- **Manual play vs. hover/focus pause:** pressing play while focus remained on
  the toggle would have been swallowed by the focus-paused state. The toggle is
  now excluded from the focus-pause rule and an explicit play overrides hover
  pausing until a tab is chosen; covered by the extended `HeroDeck` test.
- **Locale glyph coverage:** the latin font subset does not include `→`
  (U+2192); copy uses `·` and decorative arrows remain inline SVG icons, and all
  new EN/TR strings were re-checked in the browser (TR landing screenshot).
- **Reduced-motion/auto-rotation safeguards:** infinite decorative float
  animations were removed, the caret blink is finite, and the rotation toggle
  uses a 44×44 px target consistent with the icon-control policy.

## 4. Notes and honesty

- Dedicated GSAP and Three.js **skills** were still not present in
  `.opencode/skills` or global agent skills; the libraries were used directly
  following their APIs and the available design skills (frontend-design,
  ui-ux-pro-max, design-system, ui-styling, impeccable, web-design-guidelines).
- Headless Chromium used SwiftShader software WebGL; real GPU performance, frame
  rates and battery impact were not measured. The hero scene now renders more
  geometry (globe, vertex dots, rings, satellites, arcs, stars) than v1.
- Browser verification remains **Chromium only**; Firefox/WebKit were not run.
- The manual accessibility items remain open and unchanged: real screen-reader
  pass (`CP-A11Y-007`), OS 200% zoom/reflow, Windows forced-colors/High
  Contrast, long-translation/content-density review, and future screens.
- Headers were intentionally kept **non-sticky** (no change to ADR-0012 /
  M39-4F-009 status).
- Exercise previews in the deck and lesson console remain **static**; the UI
  states that C# is not compiled or executed yet.
