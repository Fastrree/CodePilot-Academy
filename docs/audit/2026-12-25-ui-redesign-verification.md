# UI Redesign Verification — Flight Deck (2026-12-25)

**Scope:** landing page and shared public/app chrome redesign, self-hosted
typography, GSAP landing choreography, Three.js hero compass scene, and visual
refresh of auth, dashboard, curriculum, lesson and profile screens.
**Related:** ADR-0013, ADR-0011, `docs/architecture/frontend-design-system.md`.
**Environment:** Windows, Node v24.13.0, local API (`http://localhost:5080`,
PostgreSQL dev database), Vite dev server (`http://localhost:5173`), Chromium
from Playwright 1.57 (`chromium-1254`) headless with SwiftShader WebGL, demo
account `demo@codepilot.local`.

> Scope rule: frontend and backend suites are reported separately and never
> combined. Backend code was not changed in this work.

## 1. Frontend gates (verified)

| Command | Result |
|---|---|
| `npm run tokens:check` | OK — `tokens.generated.css` matches `tokens.ts` (202 tokens; was 176) |
| `npm run i18n:check` | OK — 2 locales × 6 namespaces = 12 files; new landing/dashboard/curriculum copy present in EN and TR |
| `npm run typecheck` | clean (strict TypeScript) |
| `npm run lint` | clean (ESLint) |
| `npm test` | **245 passed, 34 files** (was 238 / 33; +2 flight-panel contrast tests, +5 landing experience tests) |
| `npm run build` | success |

New/updated tests of interest:

- `src/design-tokens/tokens.contrast.test.ts` — flight text/code tokens ≥4.5:1 on
  every flight surface, on-accent button text ≥4.5:1, both themes unchanged.
- `src/pages/landing/landing-experience.test.tsx` — landing sections/facts/CTA
  render; `HeroCompass` renders decorative fallback without WebGL, skips WebGL
  under `prefers-reduced-motion`, and leaves no canvas when a context cannot be
  created; icons are `aria-hidden`.
- Existing role/name/text assertions (h1, CTAs, dashboard/curriculum/lesson
  headings, skip link, theme group, language combobox) still pass **unmodified**.

## 2. Production bundle observations

- Entry JS `index-*.js` 382.11 kB (115.13 kB gzip); CSS 85.36 kB (18.28 kB gzip).
- Lazy chunks: `three.module-*.js` 753.95 kB (190.59 kB gzip), `gsap-*.js`
  70.35 kB (27.57 kB gzip), `ScrollTrigger-*.js` 42.83 kB (17.56 kB gzip).
- Self-hosted `woff2` font assets from `@fontsource-variable` packages; the
  landing page loaded Space Grotesk, Manrope and JetBrains Mono latin files (and
  latin-ext is available for Turkish glyphs).
- Vite reports `Some chunks are larger than 500 kB` for the lazy Three.js chunk
  and the pre-existing `INEFFECTIVE_DYNAMIC_IMPORT` locale warnings. Neither
  blocks the entry bundle; the Three.js chunk is only fetched after the
  reduced-motion check passes.
- No showcase code in the production bundle.

## 3. Real-browser verification (Chromium + axe-core)

Script: temporary `%TEMP%\opencode\pw\verify-ui-redesign.js`; raw result JSON at
`%TEMP%\opencode\ui-redesign-verification.json`; screenshots at
`%TEMP%\opencode\shots-ui\` (both kept outside the repository).

**Summary:** 15 steps · 40 overflow checks · **0 overflow failures** · 11 axe
runs · **0 violations** · 0 failures · 0 page errors · 10 console errors, all
expected `401 Unauthorized` responses from `GET /api/v1/auth/me` while
anonymous (not application errors).

### Landing motion and typography measurements

- `h1` computed font: `"Space Grotesk Variable", …` at 64 px desktop; body:
  `"Manrope Variable", …`; mono labels/code: `JetBrains Mono Variable`.
- Hero canvas present and `data-ready="true"` (768×768 backing size); loaded
  resources included `three.js`, `gsap.js`, `ScrollTrigger` and the three font
  files.
- 15 reveal-marked elements: 0 hidden at rest (sections stay visible by
  default) and 0 hidden after scrolling through the page.
- Reduced-motion context (`prefers-reduced-motion: reduce`): **no** Three.js
  canvas created, 15 reveal elements all visible (`stillHidden: 0`).

### Pages and themes exercised

| Page | Languages / themes checked | Overflow widths | Axe |
|---|---|---|---|
| Landing (`/`) | EN light, EN dark, TR light, reduced-motion EN | 320/375/768/1024/1440 (EN + TR) | 3 runs, 0 violations |
| Login / Register | EN light | 320/375/768/1024/1440 (login) | 2 runs, 0 violations |
| Dashboard (`/app`) | EN light, EN dark | 320/375/768/1024/1440 | 2 runs, 0 violations |
| Curriculum (`/app/learn`) | EN light, TR light | 320/375/768/1024/1440 (EN + TR) | 1 run, 0 violations |
| Lesson (`/app/learn/variables-and-data-types`) | EN light, EN dark | 320/375/768/1024/1440 | 2 runs, 0 violations |
| Profile (`/app/profile`) | EN light | 320/375/768/1024/1440 | 1 run, 0 violations |

Screenshots reviewed manually (landing desktop/mobile/TR, login, dashboard
light, curriculum, lesson, profile) to confirm layout, dark-panel contrast
(including an Alert inside the dashboard flight panel fixed during review) and
responsive stacking.

## 4. Notes and honesty

- Dedicated GSAP and Three.js **skills** were not present in `.opencode/skills`
  or global agent skills; the libraries were used directly following their APIs
  and the available design skills (frontend-design, ui-ux-pro-max, design-system,
  ui-styling, impeccable, web-design-guidelines).
- Headless Chromium used SwiftShader software WebGL; real GPU performance and
  battery impact were not measured.
- Browser verification remains **Chromium only**; Firefox/WebKit were not run.
- The manual accessibility items remain open and unchanged: real screen-reader
  pass (`CP-A11Y-007`), OS 200% zoom/reflow, Windows forced-colors/High
  Contrast, long-translation/content-density review, and future screens.
- Headers were intentionally kept **non-sticky** (no change to ADR-0012 /
  M39-4F-009 status).
