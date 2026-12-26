# ADR-0014 — Flight Deck v2: interactive cockpit preview, scroll-driven lesson console and split-screen auth

**Date:** 2026-12-25
**Status:** Superseded in part by ADR-0015 (visual language; interactive patterns remain in force)
**Deciders:** Product + Engineering
**Related:** ADR-0013 (Flight Deck identity, motion, graphics — retained as the
foundation), ADR-0011 (design system), ADR-0012 (learner experience);
`docs/architecture/frontend-design-system.md`,
`docs/audit/2026-12-25-ui-redesign-v2-verification.md`

## Context

ADR-0013 established the Flight Deck identity (deep-navy instrument panels,
self-hosted Space Grotesk / Manrope / JetBrains Mono, GSAP landing reveals and a
lazy Three.js hero compass) and shipped the first redesign. The owner reviewed
the shipped result and rejected it as not advanced enough: a static hero visual
and a flat feature grid still read like a well-themed marketing template rather
than a next-level product surface.

The v2 upgrade had to raise perceived craft and interactivity **without**
loosening the constraints that made v1 safe:

- WCAG 2.2 AA, including **2.2.2** (no auto-updating/auto-moving content without
  a pause mechanism) and `prefers-reduced-motion`;
- all copy localized (EN canonical + natural TR), no hardcoded component copy;
- tokens as the single source of truth with the drift gate;
- content visible without JS, WebGL or animation; static checks remain the
  honest limit for exercises (no C# compilation/execution is implied);
- no new dependencies beyond the owner-approved `gsap`, `three` and
  `@fontsource-variable/*` packages; headers stay non-sticky (ADR-0012 /
  M39-4F-009 unchanged).

## Decision

1. **Interactive `HeroDeck` replaces the static flight-plan aside.** A WAI-ARIA
   tab set (Flight plan / Editor / Check, arrow keys + Home/End, roving
   `tabIndex`, all three panels mounted with `hidden` so `aria-controls` always
   resolves) lets visitors inspect the planned path, a static editor preview and
   a static check preview. Auto-rotation runs only when motion is allowed and:
   - pauses on hover and while focus is inside the deck;
   - exposes an explicit **pause/play** toggle (44px-class hit area, localized
     label); pressing play resumes even though focus stays on the control;
   - stops permanently when the visitor selects a tab;
   - is off by default under reduced motion or when `matchMedia` is missing.
   Pointer tilt/spotlight is CSS-variable driven and skipped for reduced motion
   and coarse pointers. Decorative float badges no longer use infinite animations;
   the editor caret blinks a finite number of times.
2. **Upgraded Three.js `HeroCompass`.** The v1 wireframe compass core became a
   wireframe globe with Fibonacci-distributed vertex dots, an inner icosahedron
   and octahedron core, additive glow sprite, three orbit rings with satellites,
   pulsing data arcs, a starfield and pointer parallax. It keeps every v1 safety
   property: decorative (`aria-hidden`), dynamic import, skipped under reduced
   motion, no canvas residue on WebGL failure (CSS three-ring fallback), paused
   off-screen and on hidden tabs, capped pixel ratio, full GPU disposal.
3. **Asymmetric bento feature section with decorative product vignettes.**
   Features become a 12-column bento (wide/narrow cards) with inline
   `aria-hidden` visuals (`BentoVisuals.tsx`): published route, completion ring,
   static check result and language pairing. A **static token strip** (no
   infinite marquee) replaces the v1 moving strip, avoiding a WCAG 2.2.2
   auto-moving element.
4. **Scroll-driven `StepsShowcase`.** "Read, type, check" becomes a two-column
   section: a sticky dark lesson console on the left and a numbered step list on
   the right. An `IntersectionObserver` pinned to a **1px pixel scan line** above
   the viewport centre highlights the active step and updates the console
   (read skeleton / editor / static-check layers). Pixel root margins are used
   because percentage `rootMargin` resolves against the root width in Chromium
   and a tall band can overlap two steps. All step copy stays in the DOM and
   visible without the observer.
5. **Kinetic manifesto band and enhanced closing CTA.** The "Learn. Build.
   Master." band is a full-width dark section with oversized `font-size-mega`
   display type, orbit/grid decoration and subtle GSAP `scrub` vertical drift +
   orbit rotation (inside the existing reduced-motion-guarded `gsap.context`).
   The closing CTA gains concentric rings and a perspective horizon grid.
6. **Split-screen auth showcase.** `AuthCard` keeps the single `h1` and all form
   labels/links unchanged, and adds a decorative-adjacent dark "Inside the
   cockpit" panel (`auth.showcase.*`, brand mark, three check points, static code
   snippet) beside the form; it stacks below the form at ≤900px. Every auth
   screen inherits it. The showcase title is a paragraph labelled panel, not a
   second heading.
7. **Dashboard polish.** Continue card gains an orbit motif, the greeting gains a
   status dot, the progress block shows a large percent readout next to the
   unchanged `Progress` bar/label, stats and path rows gain sunken-card framing
   and hover affordances; all test-asserted headings/text are unchanged and all
   text remains from i18n.
8. **Token and locale extensions.** `tokens.ts` grows from 202 to 207 tokens:
   `font-size-hero` widened to `clamp(2.6rem, 5.6vw, 5rem)`, new
   `font-size-mega` (`clamp(2.75rem, 9vw, 7rem)`), and flight-panel utility
   tokens `color-flight-glow-soft`, `color-flight-glass`,
   `color-flight-glass-strong`, `color-flight-grid-strong`. New landing/deck,
   bento, scroll-cue and auth showcase strings are added to EN and TR; `?`-style
   glyphs missing from the latin font subset (e.g. `→`) are avoided in copy and
   replaced by icons or the middle dot.
9. **No new dependencies, no header change.** The v2 work uses the existing
   GSAP, Three.js and font packages only; headers remain non-sticky.

## Alternatives

| Alternative | Why rejected |
|---|---|
| Keep v1 and only recolor/resize sections | Owner explicitly rejected v1 as insufficiently advanced; cosmetic changes do not add interaction or depth |
| Full-page Three.js scene or always-running animation | Costly on low-end devices, distracts from copy, and moves toward WCAG 2.2.2 problems |
| Auto-playing infinite marquee for the token strip | Auto-moving content without a pause control contradicts WCAG 2.2.2; a static strip keeps the texture |
| Third-party carousel/animation/3D framework (e.g. Framer Motion, React Three Fiber) | Adds dependencies outside owner approval and duplicates the already-approved GSAP/Three.js capability |
| Uncontrolled auto-rotating hero carousel | Content would change under the reader without a stop mechanism; manual selection and pause/play keep the user in control |
| Hiding panels with conditional rendering only | `aria-controls` would point to missing ids; keeping panels mounted with `hidden` keeps relationships valid while removing inactive panels from the accessibility tree |

## Consequences

- (+) The landing page now has a hands-on product preview, a richer 3D hero, a
  bento feature layout with real visual vignettes, a scroll-driven lesson
  console, a high-impact manifesto band and a stronger closing CTA; auth and
  dashboard gain the same identity.
- (+) Every new motion/animation path is still opt-out safe: reduced motion
  disables GSAP, the Three.js scene and deck rotation (starts paused, no canvas),
  and no new infinite decorative animation was introduced.
- (+) Accessibility semantics are preserved: tabs/panels use the standard
  pattern, decorative visuals are `aria-hidden`, and the existing headings, skip
  link, theme group, language combobox and single auth `h1` are untouched.
- (+) No new runtime dependency; tokens remain the single source of truth.
- (−) Entry JS grew from 382.11 kB to 415.02 kB (115.13 → 123.68 kB gzip) and CSS
  from 85.36 kB to 123.41 kB (18.28 → 23.76 kB gzip) because the deck, bento
  visuals and steps console ship with the landing chunk; lazy Three.js
  (753.95 kB / 190.59 kB gzip) and GSAP (70.35 kB) + ScrollTrigger (42.83 kB)
  chunks are unchanged in size.
- (−) The landing page has more hand-built decorative markup and a second
  IntersectionObserver; future sections should reuse these patterns rather than
  adding more bespoke visuals.
- Reversal cost: low–medium. Each v2 section is a self-contained component under
  `src/pages/landing/`; the auth showcase is an additive `AuthCard` block.

## Verification

- Tokens: `npm run tokens:check` — OK, **207 tokens** (202 → 207).
- i18n: `npm run i18n:check` — OK, 2 locales × 6 namespaces = 12 files.
- Frontend gates: `npm run typecheck`, `npm run lint`, `npm run build` clean;
  `npm test` — **248 passed / 34 files** (245 → 248: +2 `HeroDeck` interaction
  tests, +1 auth showcase test, plus additive bento/scroll-cue assertions in the
  landing suite).
- Real Chromium (Playwright + axe-core): **18 steps**, 40 overflow checks
  (320/375/768/1024/1440) 0 failures, 11 axe runs 0 violations, 0 page errors;
  hero canvas ready at 864×864, 19 reveal elements 0 hidden before/after scroll,
  steps scroll activates the practice layer, reduced motion creates no canvas
  and keeps rotation paused/on Flight plan for 6 s. Full record:
  `docs/audit/2026-12-25-ui-redesign-v2-verification.md`.

## Review

Reviewed at acceptance (2026-12-25). ADR-0013 remains in force as the visual
identity foundation; this record covers the v2 interactive upgrade only. Revisit
if the owner sets performance budgets for the landing chunk, if Firefox/WebKit
verification reveals observer/animation differences, or if a dedicated
animation/3D design system is adopted.
