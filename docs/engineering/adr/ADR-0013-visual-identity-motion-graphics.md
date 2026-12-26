# ADR-0013 — Flight Deck visual identity, motion and graphics approach

**Date:** 2026-12-25
**Status:** Superseded by ADR-0015 (visual language; motion/graphics constraints remain in force)
**Deciders:** Product + Engineering
**Related:** ADR-0005 (brand/theming), ADR-0011 (design system), ADR-0012
(learner experience); `docs/architecture/frontend-design-system.md`,
`docs/audit/2026-12-25-ui-redesign-verification.md`

## Context

After M3.10 the learner journey worked end to end, but the interface still read
as a generic component-library demo: a single system font stack, plain white
cards and no distinctive product identity. The owner asked for a significantly
more beautiful, distinctive UI built with GSAP and Three.js plus the available
design skills.

Constraints that shaped the decision:

- Brand palette is fixed (navy `#101827`, blue `#3987F6`, accent `#8CC8FF`, light
  `#F7F9FC`) and dark/light themes must both remain WCAG 2.2 AA.
- All visible copy is localized (EN canonical + TR) and the design system
  (`src/components/**`, `src/theme/**`) must stay free of i18n imports.
- Tokens are the single source of truth (`tokens.ts` → generated CSS).
- The frontend must work without animation, without WebGL, and for users who
  prefer reduced motion; content must never depend on a visual effect.
- No external font CDN; dependencies require explicit justification.

## Decision

1. **Flight-deck visual language.** The product adopts a navigation/cockpit
   motif: deep-navy "instrument panels" (fixed dark surfaces in both themes),
   blueprint grid overlays, mono uppercase instrument labels, numbered steps and
   a compass-arrow brand mark. It is applied on the landing page (hero, flight
   plan preview, feature and step sections, closing CTA), public/app chrome,
   dashboard continue card and progress/lesson/auth surfaces.
2. **Self-hosted variable typography.** Three font families are installed from
   `@fontsource-variable` packages and bundled locally (no network font CDN):
   - **Space Grotesk Variable** — display headings (`font-display`);
   - **Manrope Variable** — body text (`font-sans`);
   - **JetBrains Mono Variable** — code, labels and instrument readouts
     (`font-mono`).
   Fonts are imported once in `src/main.tsx`; roles are wired through the
   token file and `typography.module.css`.
3. **Token extensions, same drift gate.** `tokens.ts` adds the three family
   tokens, display letter-spacing, and a `color-flight-*` group of theme-
   independent panel surfaces/text/accent/code/shadow values. Contrast pairs
   (all flight text/code tokens on every flight surface, button text on both
   accent colors) are asserted in `tokens.contrast.test.ts`; the generated CSS
   is checked by `npm run tokens:check`.
4. **GSAP for landing choreography (progressive enhancement).** `gsap` and
   `ScrollTrigger` are dynamically imported only on the landing page, only when
   `matchMedia("(prefers-reduced-motion: reduce)")` is supported and false.
   Hero items fade/rise on load; below-the-fold sections stay **visible by
   default** and are animated only when they enter the viewport
   (`ScrollTrigger.batch` + `fromTo` + `clearProps`), so print, find-in-page,
   failed chunks or interrupted JS never leave hidden content. All tweens are
   created inside `gsap.context` and reverted on unmount.
5. **Three.js for one signature hero visual.** `HeroCompass` renders a slowly
   rotating wireframe compass core behind the landing hero. It is decorative
   (`aria-hidden`, no pointer events), and:
   - builds its canvas unattached and appends only after the renderer is
     constructed, so a failed WebGL context leaves no DOM residue;
   - falls back silently to CSS rings when WebGL or the dynamic chunk fails;
   - is skipped entirely under `prefers-reduced-motion`;
   - pauses when off-screen or when the tab is hidden, caps pixel ratio and
     renders at low power;
   - disposes every geometry, material and renderer on unmount.
   It never blocks first paint or content.
6. **Dependency and license record.** `gsap@3.15.1` (GSAP Standard "no charge"
   license), `three@0.188.0` (MIT), `@types/three@0.188.0` (dev, MIT) and the
   three `@fontsource-variable/*@6.0.0` font packages (SIL OFL). `npm audit`
   reported 0 vulnerabilities at install time. Three.js and GSAP are emitted as
   lazy chunks, not part of the entry bundle.
7. **No sticky headers.** The refreshed headers remain static in normal flow,
   preserving the ADR-0012 decision and keeping M39-4F-009 N/A (no re-open
   trigger).

## Alternatives

| Alternative | Why rejected |
|---|---|
| Google Fonts / external CDN fonts | Adds a third-party runtime dependency and privacy concern; rejected in favour of self-hosted variable font packages |
| Heavy UI kit or CSS framework | Existing design system and CSS Modules already cover the product; adding a styling framework would duplicate tokens and grow the bundle |
| Three.js as full-page persistent background | Distracting, expensive on low-end devices, and risks obscuring content; one lazy, pausable hero scene gives identity with bounded cost |
| Animating content from `opacity: 0` on mount for all sections | Content would be invisible without JS/motion or if a chunk fails; visibility-by-default with enter-only reveals is safer |
| Keeping the old neutral look and only adding gradients | Does not deliver a distinctive identity or the requested GSAP/Three.js experience |

## Consequences

- (+) The product gains a recognizable brand voice (Flight Deck) across public
  and learner screens while keeping both themes and all existing copy/roles.
- (+) Motion and 3D are progressive: unit tests, reduced-motion users, no-WebGL
  browsers and failed chunks all keep a complete, readable page.
- (+) Typography is self-hosted and offline-friendly; font files load by
  unicode-range, so EN/TR only fetch latin/latin-ext subsets.
- (−) JavaScript bundle grows with lazy chunks: Three.js ≈754 kB (≈191 kB gzip)
  and GSAP + ScrollTrigger ≈113 kB (≈46 kB gzip), downloaded only on the landing
  page when motion is allowed. Vite warns about the >500 kB lazy chunk; it does
  not affect initial entry load.
- (−) Three.js adds GPU work on the landing page; mitigated with visibility
  pausing, low-power preference and a reduced-motion opt-out.
- Reversal cost: low–medium. Removing GSAP/Three.js means deleting the two
  dynamic imports and dependencies; Flight Deck styling is ordinary CSS Modules
  + tokens.

## Verification

- Tokens: `npm run tokens:check` — OK, 202 tokens (176 → 202); flight-deck
  contrast assertions in `src/CodePilot.Web/src/design-tokens/tokens.contrast.test.ts`.
- Unit tests: `npm test` — 245 passed / 34 files, including new
  `src/pages/landing/landing-experience.test.tsx` (sections, WebGL-unavailable
  fallback, reduced-motion skip, icon decoration).
- Real Chromium (Playwright + axe-core): 15 steps, 40 overflow checks
  (320/375/768/1024/1440) 0 failures, 11 axe runs 0 violations, 0 page errors;
  hero canvas ready; 15 reveal elements visible before/after scroll; reduced-
  motion context creates no canvas. Full record:
  `docs/audit/2026-12-25-ui-redesign-verification.md`.
- Production build lists `three.module` (753.95 kB / 190.59 kB gzip), `gsap`
  (70.35 kB / 27.57 kB gzip) and `ScrollTrigger` (42.83 kB / 17.56 kB gzip) as
  separate chunks.

## Review

Reviewed at acceptance (2026-12-25). Revisit if landing performance budgets are
introduced, a WebGL-incompatible fleet is observed, or a dedicated animation /
3D design system is adopted.
