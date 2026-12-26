# UI Redesign v3 Verification — Blueprint Flight Manual (2026-12-26)

**Scope:** Full redesign round three on top of `main` (v1 `f2be9a3`, v2 `a8a7a83`
rejected): "Blueprint Flight Manual" visual world — cobalt blueprint sheets,
drafting paper, highlighter-yellow annotations and ink-navy manual pages; new
token groups; landing rebuilt (metadata-strip hero, split highlighted title,
voxel "C#" Three.js `HeroCompass`, paper `HeroDeck` sheet, four manual feature
plates, highlighter slogan poster, ink-manual `StepsShowcase`, cobalt closing
CTA); restyled public/app shells, split cobalt auth showcase, ink dashboard
continue card and ink code blocks.
**Related:** ADR-0015 (supersedes the visual language of ADR-0013/0014; their
interaction/motion constraints retained), ADR-0011, ADR-0012,
`docs/architecture/frontend-design-system.md`.
**Environment:** Windows, Node v24.13.0, local API (`http://localhost:5080`,
PostgreSQL dev database), Vite dev server (`http://localhost:5173`), Chromium
from Playwright 1.57 (`chromium-1254`) headless with SwiftShader WebGL, demo
account `demo@codepilot.local`.

> Scope rule: frontend and backend suites are reported separately and never
> combined. Backend code was not changed in this work. Backend figures remain
> those recorded in the M3.10 verification (2026-12-25).

## 1. Frontend gates (verified 2026-12-26)

| Command | Result |
|---|---|
| `npm run tokens:check` | OK — `tokens.generated.css` matches `tokens.ts` (**228 tokens**; was 207) |
| `npm run i18n:check` | OK — 2 locales × 6 namespaces = 12 files; `landing.titleLead` / `landing.titleAccent` present in EN and TR |
| `npm run typecheck` | clean (strict TypeScript) |
| `npm run lint` | clean (ESLint) |
| `npm test` | **251 passed, 34 files** (was 248 / 34; token contrast suite rewritten for blueprint/highlight/paper/ink/selection pairs) |
| `npm run build` | success (`✓ built in 972ms`) |

Updated tests of interest:

- `src/design-tokens/tokens.contrast.test.ts` — 11 contrast assertions: light
  and dark semantic text pairs, focus ring, semantic key parity, blueprint
  text/code on blueprint sheets, highlighter yellow with ink text, ink manual
  text/code, paper sheets with ink text, selection pairs in both themes, and
  control-border 3:1 in both themes.
- Existing landing/deck/steps/auth/dashboard a11y and i18n assertions (titles,
  tab names, "Static check only — nothing runs on a server yet.", facts,
  "2 modules · 4 lessons", skip link, theme group, language combobox, single
  auth `h1`, honesty copy) all pass **unmodified**.

## 2. Production bundle observations

- Entry JS `index-*.js` **414.60 kB (123.30 kB gzip)** (v2: 415.02 kB /
  123.68 kB gzip — effectively flat); CSS `index-*.css` **129.57 kB (24.55 kB
  gzip)** (v2: 123.41 kB / 23.76 kB gzip — +6.16 kB / +0.79 kB gzip for the
  blueprint grids, rulers, plate surfaces and fallback drafting frame).
- Lazy chunks unchanged in size: `three.module-*.js` 753.95 kB (190.59 kB gzip),
  `gsap-*.js` 70.35 kB (27.57 kB gzip), `ScrollTrigger-*.js` 42.83 kB (17.56 kB
  gzip).
- Self-hosted `woff2` font assets unchanged (Space Grotesk, Manrope, JetBrains
  Mono; latin + latin-ext subsets).
- Vite still reports the pre-existing warnings: `Some chunks are larger than
  500 kB` for the lazy Three.js chunk and `INEFFECTIVE_DYNAMIC_IMPORT` for the
  locale catalogues. Neither blocks the entry bundle; Three.js is only fetched
  after the reduced-motion check passes.
- No showcase code in the production bundle. No new dependencies.

## 3. Real-browser verification (Chromium + axe-core)

Script: temporary `%TEMP%\opencode\pw\verify-ui-redesign.js`; screenshots at
`%TEMP%\opencode\shots-ui\` (kept outside the repository). Additional manual
close-ups (`v3-hero-1440/1280/1024/960.png`, `v3-landing-full.png`,
`v3-landing-tr-390.png`) were captured for visual review.

**Summary:** 18 steps · 40 overflow checks · **0 overflow failures** · 11 axe
runs · **0 violations** · 0 failures · 0 page errors · 10 console errors, all
expected `401 Unauthorized` responses from `GET /api/v1/auth/me` while anonymous
(not application errors).

### Key measurements and interaction checks

- **Typography:** `h1` computed font `"Space Grotesk Variable", …` at 72 px
  (1440), body `"Manrope Variable", …`; mono annotations/code JetBrains Mono.
- **Hero canvas:** present with `data-ready="true"`, backing size **835×880**
  (right-anchored `min(56rem, 58vw)` stage so the voxel C# blocks stay clear of
  the hero copy at 1024–1440); loaded resources include `three.js`, `gsap.js`,
  `ScrollTrigger` and font files (TR loads the Space Grotesk latin-ext subset).
- **Reveals:** 19 reveal-marked elements — 0 hidden at rest and 0 hidden after
  scrolling through the landing page.
- **Hero deck:** tabs switch panels; manual selection stops rotation and restores
  the Flight plan panel; honesty copy and labels unchanged. Pause/play control
  still present and functional.
- **Steps showcase:** scrolling step 02 into the viewport activates the
  `practice` console layer (`STEPS_ACTIVE practice`).
- **Reduced motion:** no Three.js canvas created (`canvas: false`), CSS drafting
  fallback visible, 19 reveal elements all visible (`stillHidden: 0`), rotation
  stays paused on Flight plan for 6 s.

### Pages and themes exercised

| Page | Languages / themes checked | Overflow widths | Axe |
|---|---|---|---|
| Landing (`/`) | EN light, EN dark, TR light, reduced-motion EN | 320/375/768/1024/1440 (EN + TR) | 3 runs, 0 violations |
| Login / Register | EN light | 320/375/768/1024/1440 (login) | 2 runs, 0 violations |
| Dashboard (`/app`) | EN light, EN dark | 320/375/768/1024/1440 | 2 runs, 0 violations |
| Curriculum (`/app/learn`) | EN light, TR light | 320/375/768/1024/1440 (EN + TR) | 1 run, 0 violations |
| Lesson (`/app/learn/variables-and-data-types`) | EN light, EN dark | 320/375/768/1024/1440 | 2 runs, 0 violations |
| Profile (`/app/profile`) | EN light | 320/375/768/1024/1440 | 1 run, 0 violations |

Screenshots reviewed manually (landing desktop 1440/1280/1024/960, full-page
light/dark, TR mobile 390, reduced-motion, login/register light, login dark,
dashboard light/dark, curriculum, lesson) to confirm blueprint/paper/ink
surfaces, highlighted title, voxel C# monogram placement, plate rhythm,
sticky steps preview, auth showcase and responsive stacking.

### Issues caught and fixed during this verification

- **Voxel monogram overlapping hero copy:** an intermediate placement anchored
  the Three.js stage to the right column; at 1440 the cubes drifted left over
  the highlight title and description. Restored the stage as a child of the
  hero section, narrowed it to `min(56rem, 58vw)` and capped the lead paragraph
  width (`min(34rem, 32vw)`, reset to 34rem at ≤960 px) so cubes sit behind the
  preview sheet and never behind body text at 1024/1280/1440.
- **Flight-token cleanup:** `typography.module.css` `.codeBlock`,
  `PublicLayout.module.css`, `Auth.module.css` and `DashboardPage.module.css`
  still referenced the removed `color-flight-*` group; all were rewritten to the
  fixed blueprint/highlight/paper/ink groups (verified zero remaining
  `color-flight` references in `src/CodePilot.Web/src`).
- **Token drift gate:** `tokens.generated.css` was regenerated after the v3
  token rewrite (`tokens:check` now OK, 228 tokens).
- **Unused import:** `type * as Three` was left in `HeroCompass.tsx` after the
  scene rewrite; removed to keep typecheck/lint clean.

## 4. Notes and honesty

- Dedicated GSAP and Three.js **skills** were still not present; the libraries
  were used directly following their APIs and the available design skills.
  `concept-seed` refused to run without a `PRODUCT.md` (`NO_PRODUCT_MD`), so the
  v3 concept was developed without it.
- Headless Chromium used SwiftShader software WebGL; real GPU performance,
  frame rates and battery impact were not measured.
- Browser verification remains **Chromium only**; Firefox/WebKit were not run.
- The manual accessibility items remain open and unchanged: real screen-reader
  pass (`CP-A11Y-007`), OS 200% zoom/reflow, Windows forced-colors/High
  Contrast, long-translation/content-density review, and future screens.
- Headers were intentionally kept **non-sticky** (no change to ADR-0012 /
  M39-4F-009 status).
- Exercise previews in the deck and lesson console remain **static**; the UI
  states that C# is not compiled or executed yet.
- Vitest emits the non-failing jsdom `HTMLCanvasElement.getContext()` notice
  (no `@napi-rs/canvas` installed); tests pass without it.
