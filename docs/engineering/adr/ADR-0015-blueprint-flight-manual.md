# ADR-0015 — Blueprint Flight Manual: blueprint sheets, drafting paper and highlighter annotations

**Date:** 2026-12-26
**Status:** Superseded by ADR-0016 (visual language; motion, reduced-motion, pause/play and static-check constraints remain in force)
**Deciders:** Product + Engineering
**Related:** supersedes the visual language of ADR-0013 and ADR-0014 (their
motion, reduced-motion, progressive-enhancement, pause/play and accessibility
constraints are carried forward and remain in force); ADR-0005 (brand/theming),
ADR-0011 (design system), ADR-0012 (learner experience);
`docs/architecture/frontend-design-system.md`,
`docs/audit/2026-12-26-ui-redesign-v3-verification.md`

## Context

The owner reviewed both shipped Flight Deck iterations on `main` and rejected
them: v1 (`f2be9a3`) as not advanced enough, and v2 (`a8a7a83`, dark-navy hero
with an orbit globe, bento feature grid, dark giant-word band, dark scroll
console and split auth) as still not it. The instruction for round three was to
start over from the concept level — think better, structure it better, be
bolder — not to re-tint v2.

The v1/v2 attempts shared the same root problem: they kept the product inside a
dark-navy "flight deck cockpit" glass/glow vocabulary that is common in AI/SaaS
templates and reads as a themed component library rather than a designed
artifact. A genuinely bolder direction had to change the **world**, not the
shade, while keeping every safety constraint that made the earlier work
shippable:

- WCAG 2.2 AA, including pause/play for auto-rotating preview (2.2.2),
  `prefers-reduced-motion`, visible focus, skip link, existing roles/labels;
- all user-facing copy localized via i18n (EN canonical + natural TR); no
  hardcoded text in components or CSS-module-only directories;
- tokens as the single source of truth with the drift gate (`tokens:check`);
- copy and content visible without JS/WebGL/animation; exercises remain static
  structural checks and the UI must not imply C# compilation or execution;
- no new dependencies beyond the already approved `gsap`, `three` and
  `@fontsource-variable/*`; headers remain non-sticky (ADR-0012 / M39-4F-009).

## Decision

1. **New visual world — "Blueprint Flight Manual".** Replace the dark navy
   Flight Deck identity with a drafting-table / engineering-manual language:
   saturated **cobalt blueprint sheets** (`#1b3fd1` base, `#102c9c` deep,
   `#2a4fe0` bright) carrying drafting grids and ruler ticks; warm **drafting
   paper** (`#f3f0e7` page ground, `#fbf9f3` sheets) for the product chrome and
   manual plates; **ink-navy** (`#0b1226` / `#101827`) for code and manual
   pages; and **highlighter yellow** (`#ffd43b` / `#ffc21f`) for annotation
   marks, title-block tabs and primary actions. Geometry sharpens to cut-paper
   corners (`0.125rem`–`1rem`) and hard offset paper shadows replace blurred
   elevation on display surfaces. No gradient text, no decorative glass/blur,
   no zero-offset halos.
2. **Token layer re-founded.** `src/design-tokens/tokens.ts` replaces the
   `color-flight-*` group with four fixed, theme-independent groups —
   `color-blueprint-*`, `color-highlight-*`, `color-paper-*`, `color-ink-*` —
   and retunes the semantic light/dark palettes around warm paper and ink navy
   (plus selection tokens and a sharper radius scale). Total tokens grow from
   **207 to 228**. Anything placed on a blueprint, paper, highlighter or ink
   surface must use that group's fixed tokens (never theme-dependent semantic
   colours), enforced by CSS-module descendant overrides and asserted in
   `tokens.contrast.test.ts` (blueprint text/code, highlight/ink, ink manual
   text/code, paper sheets and selection pairs all ≥ 4.5:1).
3. **Landing rebuilt as numbered manual pages.**
   - **Hero (cobalt blueprint sheet):** a drafting-sheet metadata strip reuses
     `landing.eyebrow` as the tag cell in a title-block row (no stacked kicker);
     the `h1` is split via `landing.titleLead` + `landing.titleAccent` with the
     accent line set as a highlighter-yellow marker block with an ink offset
     shadow; title-block facts reuse the existing fact keys; the primary CTA is
     highlighter yellow with an ink offset shadow beside a ghost ink-outline
     CTA; the scroll cue and static token strip anchor the sheet footer.
   - **Hero graphics (`HeroCompass.tsx`):** the Three.js scene is rewritten in
     place as a **voxel "C#" block monogram** — instanced paper blocks for the C
     and highlighter blocks for the #, ink edge lines, and a drafted
     registration frame with corner crosshairs. It retains every v1/v2 safety
     property: decorative `aria-hidden`, lazy dynamic `import("three")` after
     the reduced-motion check, no canvas when motion is reduced or WebGL fails
     (CSS drafting-frame fallback stays), paused off-screen/hidden-tab,
     capped pixel ratio, calm oscillation (no endless spin), full GPU disposal.
   - **`HeroDeck` (paper preview sheet):** component markup, WAI-ARIA tabs,
     keyboard support, pause/play rotation control and honesty copy ("Static
     check only — nothing runs on a server yet.") are unchanged; only the CSS
     module is restyled as a drafting-paper sheet with a title-block header
     strip, sharp tabs and highlighter active states.
   - **Features (four manual plates):** the bento grid is replaced by four
     full-width plates on **paper → cobalt → highlighter → ink** surfaces, each
     with a numbered title-block head and a two-column copy+diagram body
     (alternating sides, stacking on small screens). Existing `BentoVisuals`
     components are kept and receive a `--plate-*` custom-property contract
     from the plate surface so each vignette adapts to its ground.
   - **Slogan poster:** the full-width band becomes highlighter-yellow with
     oversized ink `Space Grotesk` "Learn. Build. Master." type, a drafted
     registration mark rotated subtly by the existing reduced-motion-guarded
     GSAP scrub, and a title-block footer.
   - **`StepsShowcase`:** restyled as an ink-navy manual page with a sticky
     drafting-paper lesson sheet preview and a highlighter-marked active step;
     the `IntersectionObserver` pixel scan line, DOM order and step copy are
     unchanged.
   - **Closing CTA:** a cobalt blueprint sheet with grid, ruler edge and
     highlighter offset shadow; existing copy/keys unchanged.
4. **Shell, auth, dashboard and prose surfaces joined to the same world.**
   - `PublicLayout.module.css`: non-sticky drafting-paper header over a 2px ink
     rule with a cobalt/highlighter masthead stripe; the shared `BrandMark` is
     a sharp cobalt square with an ink frame and highlighter offset shadow;
     footer on paper with a highlighter slogan stamp.
   - `AppShell.module.css`: flat cobalt top accent and ink rule (replacing the
     v2 gradient glow), highlighter active nav tab and ink-bordered nav group.
   - `AuthCard`/`Auth.module.css`: split-screen shell kept (single `h1`, same
     labels/links) with the form on paper and a fixed cobalt blueprint showcase
     — drafting grid, registration ring, highlighter eyebrow stamp, checklist
     marks, and an ink code snippet using ink code tokens — stacked below the
     form at ≤900 px.
   - `DashboardPage.module.css`: the continue card becomes an ink manual card
     with a drafted grid, yellow offset shadow and highlighter action;`typography`
     `.codeBlock` uses fixed ink tokens.
5. **Craft and accessibility constraints held.** Metadata strips / title blocks
   / side labels replace any eyebrow-above-heading pattern; no icon+heading+text
   card grids; existing test-asserted copy, roles, labels, tab behavior,
   honesty statements, skip link, theme group and language combobox are
   preserved; auto-rotation retains its pause/play control; static exercise
   checks remain explicitly stated as not compiling or running C#. No new
   dependencies; headers remain non-sticky.

## Alternatives

| Alternative | Why rejected |
|---|---|
| Keep the dark navy Flight Deck and adjust colours/spacing again | Both shipped dark-navy iterations were rejected by the owner; re-tinting would repeat the same template-like world |
| Glassmorphism / blurred gradient SaaS hero | Owner asked for brave and distinct; blurred glass and gradient text also conflict with the craft floor and fixed-surface contrast discipline |
| Retain the bento feature grid with new colours | Explicitly rejected v2 pattern; manual plates give the features a readable editorial rhythm instead of card tiles |
| Purely CSS/SVG hero mark | Keep the approved Three.js capability with a more ownable artifact (voxel C# blocks) while retaining progressive enhancement and fallback |
| Always-on WebGL scene or auto-rotating hero content without control | Accessibility and cost; the existing dynamic-import, reduced-motion skip and pause/play rotation are kept |
| New animation/3D/UI dependencies | No additional approval; GSAP, Three.js and the three self-hosted font families are sufficient |
| Rewrite ADR-0013/0014 in place | ADRs are immutable; this record supersedes their visual language and carries their interaction/motion constraints forward |

## Consequences

- (+) A distinct drafting-table / blueprint-manual identity runs through the
  landing, shell, auth, dashboard and prose surfaces, with a consistent set of
  fixed surface tokens; v2's dark glass/navy look is gone.
- (+) Safer contrast reasoning: content on blueprint/highlight/paper/ink grounds
  never depends on theme-dependent semantic colours; the contrast suite asserts
  each fixed surface's text/code pairs.
- (+) Accessibility, i18n and honesty guarantees are unchanged: same roles and
  labels, same tabs and rounded-keyboard behavior, reduced-motion skip, no
  canvas fallback, static-check copy, non-sticky headers.
- (+) No new dependencies (`package.json` unchanged).
- (−) CSS grows slightly (129.57 kB / 24.55 kB gzip vs 123.41 kB / 23.76 kB gzip)
  for the grid/ruler/plate/fallback layers; entry JS is essentially flat
  (414.60 kB / 123.30 kB gzip vs 415.02 kB / 123.68 kB gzip).
- (−) Four fixed surface groups require discipline: new components placed on
  theme-independent surfaces must consume the matching group (or `--plate-*`
  variables) instead of semantic tokens.
- Reversal cost: medium. Tokens and CSS modules carry most of the change;
  `LandingPage.tsx` adds the title split and plate structure, `HeroCompass.tsx`
  swaps the scene, and shell/auth/dashboard changes are CSS-level.

## Verification

- Tokens: `npm run tokens:check` — OK, **228 tokens** (207 → 228), regenerated by
  `npm run tokens:build`.
- i18n: `npm run i18n:check` — OK, 2 locales × 6 namespaces = 12 files; new
  `landing.titleLead` / `landing.titleAccent` keys in EN and TR.
- Frontend gates: `npm run typecheck`, `npm run lint` clean; `npm test` —
  **251 passed / 34 files** (248 → 251: rewritten token contrast suite); `npm run
  build` success.
- Real Chromium (Playwright + axe-core): 18 steps, 40 overflow checks
  (320/375/768/1024/1440) 0 failures, 11 axe runs 0 violations, 0 page errors;
  hero canvas ready at 835×880 with a 19-reveal landing all visible before/after
  scroll, steps scroll activates the practice layer, reduced motion creates no
  canvas and keeps rotation paused for 6 s. Full record:
  `docs/audit/2026-12-26-ui-redesign-v3-verification.md`.

## Review

Reviewed at acceptance (2026-12-26). ADR-0013 and ADR-0014 are superseded as
visual-language decisions; their progressive-enhancement, motion-safety,
pause/play, reduced-motion and static-check constraints remain binding and are
restated in this decision. Revisit if the owner sets stricter performance
budgets, if Firefox/WebKit verification shows surface-token colour gaps, or if a
future identity direction replaces the blueprint/manual metaphor.
