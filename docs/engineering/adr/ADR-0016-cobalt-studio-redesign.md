# ADR-0016 — Cobalt Studio: ice-blue studio canvas, royal-blue ocean panels and navy night terminals across every component

**Date:** 2026-12-26
**Status:** Accepted
**Deciders:** Product + Engineering
**Related:** supersedes the visual language of ADR-0015 (and therefore the
visual language of ADR-0013 and ADR-0014; their motion, reduced-motion,
progressive-enhancement, pause/play and static-check constraints are carried
forward and remain in force); ADR-0005 (brand/theming), ADR-0011 (design
system), ADR-0012 (learner experience);
`docs/architecture/frontend-design-system.md`,
`docs/audit/2026-12-26-ui-redesign-v4-verification.md`

## Context

The owner reviewed the shipped third iteration (v3, `78feb1f`, "Blueprint Flight
Manual") on `main` and rejected it as well. The feedback had two parts: the
opening/landing section must present and sell the site much better, and the
redesign kept skipping the ordinary components instead of renewing all of them.
Previous attempts (v1 `f2be9a3`, v2 `a8a7a83`, v3 `78feb1f`) changed the
landing world or re-tinted surfaces while leaving large parts of the component
library and chrome in earlier styles.

The direction for v4 therefore had to (a) replace the blueprint/paper/
highlighter visual world with a cleaner, rounded studio identity that puts the
headline and product first, and (b) visibly restyle the whole component
library (`src/components/**`) plus every shell, page and auth surface, not just
the landing page. Constraints that made the earlier work shippable remain
binding:

- WCAG 2.2 AA, visible focus, skip link, existing roles/labels, reduced motion
  and pause/play for the auto-rotating hero preview (2.2.2);
- all user-facing copy localized via i18n (EN canonical + natural TR) with no
  hardcoded component text; honest static-check notes preserved;
- tokens as the single source of truth with the drift gate (`tokens:check`);
- content visible without JS/WebGL/animation; exercises remain static
  structural checks and the UI must not imply C# compilation or execution;
- no new dependencies beyond the already approved `gsap`, `three` and
  `@fontsource-variable/*`; headers remain non-sticky (ADR-0012 / M39-4F-009).

## Decision

1. **New visual world — "Cobalt Studio".** Replace the drafting-table/paper
   palette with a bright **ice-blue studio canvas** (`#eef4fb`), **white
   surfaces**, **royal-blue ocean panels** (`#1d4ed8` base, `#163ca8` deep),
   **deep-navy night terminals** (`#0b1424` base, `#060d18` deep, `#121f36`
   surface), **brand-sky sheets** (`#8cc8ff` with navy ink) and a fixed
   **cloud sheet** (`#f7faff`). Geometry rounds to a studio scale (`sm`
   0.375rem, `md` 0.625rem, `lg` 0.875rem, `xl` 1.25rem, `2xl` 1.75rem, `3xl`
   2.25rem, `full` 9999px) with pill CTAs/tabs and soft directional shadows
   (no hard offset shadows, no aviation wording, no yellow highlighter). Brand
   values stay fixed (navy `#101827`, blue `#3987F6`, sky `#8CC8FF`, light
   `#F7F9FC`); `color-primary` remains an accessible shade of brand blue.
2. **Token layer re-founded.** `src/design-tokens/tokens.ts` replaces the
   `color-blueprint-*`, `color-highlight-*`, `color-paper-*` and `color-ink-*`
   groups with four fixed, theme-independent groups — `color-ocean-*`,
   `color-night-*`, `color-sky-*`, `color-cloud-*` — and retunes the light and
   dark semantic palettes (ice-blue light background, white surfaces, navy
   text, blue primary; navy night dark theme). Total tokens grow from **228 to
   243** (`tokens.generated.css` regenerated). Anything placed on an ocean,
   night, sky or cloud surface must use that group's fixed tokens (never
   theme-dependent semantic colours); descendant overrides and the
   `--plate-*` contract enforce this, and `tokens.contrast.test.ts` (14 tests)
   asserts every fixed pair plus light/dark semantic pairs ≥ 4.5:1.
3. **Whole component library renewed.** All 19 CSS modules under
   `src/components/**` were rewritten to the Cobalt Studio geometry and
   palettes: buttons/links (pill CTAs, gallery/focus states, soft shadows),
   form controls (rounded inputs/selects/switches/choices with the 3:1
   control-border preserved), alerts/badges/empty states/indicators (soft
   tinted surfaces), layout, navigation (pill tabs/breadcrumbs/pagination),
   overlays (rounded dialogs/menus/tooltips) and typography. No component
   imports i18n; API, roles, labels and keyboard behavior are unchanged.
4. **Landing rebuilt to sell the product first.**
   - **Hero:** the oversized Space Grotesk `h1` leads the page with
     `landing.titleLead` + a brand-sky-highlighted `landing.titleAccent`, the
     honest pitch, pill primary/sign-in CTAs, the facts row, then the scroll
     cue, token strip and the `sheetBar`/`sheetTag` metadata strip in the
     **hero footer** (no eyebrow above the heading).
   - **Hero graphics (`HeroCompass.tsx`):** the Three.js scene is rewritten in
     place as a floating voxel "C#" block monogram in a rounded studio frame on
     the ice-blue canvas (cloud blocks for the C, royal-blue ocean blocks for
     the #, navy edges, sky/ocean frame; CSS studio-frame fallback). It keeps
     every safety property: decorative `aria-hidden`, lazy dynamic
     `import("three")` after the reduced-motion check, no canvas when motion is
     reduced or WebGL fails, paused off-screen/hidden-tab, capped pixel ratio,
     calm oscillation, full GPU disposal, and hides below 1120 px so copy always
     rests on the clean dot-grid canvas.
   - **`HeroDeck`:** component markup, WAI-ARIA tabs (Path / Editor / Check),
     keyboard support, pause/play rotation control and honesty copy are
     unchanged; restyled as a deep-navy night terminal window with sky/navy
     pills and a floating cloud progress card; flight-plan wording removed from
     the sample code.
   - **Features:** four rounded plates on cloud → ocean → sky → night surfaces
     via the `--plate-*` contract consumed by `BentoVisuals.module.css`;
     numbered studio heads replace the v3 title blocks.
   - **Slogan band:** full-bleed night navy with oversized type and the last
     word ("Master.") in sky, plus a sky stamp; existing reduced-motion-guarded
     GSAP scrub unchanged.
   - **`StepsShowcase`:** light studio section with a sticky night console
     beside rounded step cards; `IntersectionObserver` scan line, DOM order and
     copy unchanged.
   - **Closing CTA:** rounded ocean panel with sky/navy primary CTA.
5. **Shells, auth, dashboards and prose surfaces joined to the same world.**
   - `PublicLayout.module.css`: non-sticky white header with a rounded
     royal-blue brand tile and pill links; white footer with a pill slogan
     stamp.
   - `AppShell.module.css`: non-sticky white header with a pill nav group,
     royal-blue active pill and rounded brand tile; soft page surfaces.
   - `AuthCard`/`Auth.module.css`: split-screen shell kept (single `h1`, same
     labels/links) with the form on a white rounded card and a fixed royal-blue
     ocean showcase (studio grid, rounded ring, sky stamp, night code snippet)
     stacking below at ≤900 px.
   - `DashboardPage`, `CurriculumPage`, `LessonPage`, `ProfilePage`,
     `NotFoundPage`, `ExerciseCard`, `CodeEditor`, `ThemeToggle`, `App`:
     rounded cards, pill buttons, ocean continue card with night/sky code and
     ribbon accents; dashboard/curriculum eyebrow `<p>` kickers removed.
6. **Copy and i18n refreshed with the visual change.** Flight/aviation wording
   is removed from EN and TR copy (`landing.stepsTitle/Body`, `ctaTitle`,
   `ctaEyebrow`, `pathPreviewLabel/File`, `deck.tabPlan`, `dashboard` and
   `learning` deck eyebrows removed, auth showcase text, hero deck sample
   code) in favour of product/learning language; static-check honesty notes are
   unchanged. Keys/schema, both locales and the i18n drift gate stay valid.

## Alternatives

| Alternative | Why rejected |
|---|---|
| Re-tint the Blueprint Flight Manual again | Owner rejected v3 and earlier variants; the blueprint/paper/highlighter metaphor was the problem, not just its hues |
| Change the landing only, keep old component CSS | Directly contradicted the owner's request to renew the components generally |
| Keep sharp cut-paper geometry with the new palette | Would preserve v3's visual signature; rounded studio scale + pill actions is the deliberate break |
| Redesign as another dark-navy hero | v2's dark-navy hero was rejected; Cobalt Studio leads with a light ice-blue studio canvas and uses navy only for product terminals/code |
| New dependencies or icon/text experiments | No additional dependency approval; the approved fonts, GSAP and Three.js are sufficient |
| Rewrite ADR-0013/0014/0015 in place | ADRs are immutable; this record supersedes their visual language and carries forward their interaction/motion/static-check constraints |

## Consequences

- (+) A consistent rounded studio identity now reaches every component-library
  module, shell, page and auth screen, not only the landing page; the hero
  leads with a selling headline, clear pitch and interactive product window.
- (+) Fixed surface tokens remain explicit and contrast-asserted; semantics,
  keyboard behavior, i18n parity and honest static-check notes are unchanged.
- (+) No new dependencies (`package.json` unchanged).
- (−) CSS is slightly smaller (126.77 kB / 24.41 kB gzip vs 129.57 kB / 24.55 kB
  gzip for v3); entry JS is essentially flat (414.79 kB / 123.34 kB gzip vs
  414.60 kB / 123.30 kB gzip).
- (−) Four fixed surface groups (ocean/night/sky/cloud) require ongoing
  discipline: new components placed on them must consume the matching group or
  `--plate-*` variables. Reversal cost: medium (tokens + CSS modules carry the
  change; the landing/markup structure is largely unchanged).

## Verification

- Tokens: `npm run tokens:check` — OK, **243 tokens** (228 → 243); regenerated
  with `npm run tokens:build`.
- i18n: `npm run i18n:check` — OK, 2 locales × 6 namespaces = 12 files; keys,
  placeholders and plural forms valid.
- Frontend gates: `npm run typecheck` and `npm run lint` clean; `npm test` —
  **254 passed / 34 files** (251 → 254: rewritten contrast suite with 14
  tests); `npm run build` success.
- Real Chromium (Playwright + axe-core): 18 steps, 40 overflow checks
  (320/375/768/1024/1440) 0 failures, 11 axe runs 0 violations, 0 page errors;
  hero canvas ready on the 1440 viewport, 18 reveal elements with 0 hidden
  before/after scroll, steps scroll activates the practice layer; reduced
  motion creates no canvas and keeps rotation paused with the Path tab
  selected for 6 s. Full record:
  `docs/audit/2026-12-26-ui-redesign-v4-verification.md`.

## Review

Reviewed at acceptance (2026-12-26). ADR-0015 is superseded as a
visual-language decision; ADR-0013 and ADR-0014 motion/graphics patterns remain
in force as restated in the decision above. Revisit if the owner requests a
different identity direction, if Firefox/WebKit checks show fixed-surface
token gaps, or if accessibility manual audits find contrast/focus problems on
the new rounded controls.
