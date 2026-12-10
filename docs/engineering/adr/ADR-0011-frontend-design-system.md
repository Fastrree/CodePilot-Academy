# ADR-0011 — Frontend design system (tokens, theming, component library)

**Date:** 2026-12-11
**Status:** Accepted
**Deciders:** Engineering + Product
**Related:** ADR-0005 (i18n/brand/theming), ADR-0006 (solution layout), ADR-0002
(stack); `docs/architecture/frontend-design-system.md`

## Context

Phase 1 needs a UI foundation before product screens exist. The frontend was a
single start screen with one global stylesheet: four brand colors plus a handful of
inline values, theming only via `prefers-color-scheme`, **no component library**,
**no automated accessibility checks**, and hardcoded sizes/colors repeated in CSS.
Future screens would otherwise re-invent spacing, colors and controls, and drift
from WCAG 2.2 AA and the brand.

## Decision

1. **Single token source.** All visual values live in
   `src/design-tokens/tokens.ts`; a deterministic generator
   (`scripts/generate-css-tokens.mjs`) emits `tokens.generated.css` as `--cp-*`
   custom properties. A drift check (`npm run tokens:check`) runs locally and in CI;
   hand-edits to generated CSS are rejected. Only `breakpoints` (numbers) are
   exported to JS because CSS media queries cannot use `var()`.
2. **CSS Modules** (`*.module.css`) for component styles — built into Vite, no new
   dependency, no class-name collisions. `global.css` keeps only the reset, element
   defaults, focus-visible and reduced-motion rules.
3. **Light / dark / system theming.** `ThemeMode = light | dark | system`, owned by a
   `ThemeProvider`, applied via `data-theme` + `color-scheme`, persisted in
   `localStorage`, with a **pre-paint inline script** to prevent theme flash. Storage
   and matchMedia failures never block the app. Both themes define identical semantic
   keys; the raw brand blue stays the accent and an accessible shade of the same hue
   is used for text-bearing surfaces.
4. **Component library** (layout, typography, actions, forms, feedback, overlays,
   navigation) with strict TypeScript prop APIs, token-based styling, and built-in
   disabled/loading/error states. Native HTML first; ARIA only where meaningful.
5. **Accessibility is verified, not claimed.** `axe-core` runs over component
   compositions and the showcase; token color pairs are asserted against WCAG
   contrast thresholds; keyboard and dialog focus behavior are tested. `axe-core` and
   `@testing-library/user-event` are **devDependencies only**.
6. **Development-only showcase** (`?showcase` behind `import.meta.env.DEV`), removed
   from the production bundle (verified by inspecting `dist/`).
7. **Product screens are out of scope.** This is the foundation only.

## Alternatives

| Alternative | Why rejected |
|---|---|
| Tailwind / utility CSS framework | New dependency and a different authoring model than the existing plain-CSS codebase; utility noise in JSX |
| CSS-in-JS (styled-components/emotion) | Runtime cost and a new dependency for no benefit over CSS Modules |
| Concurrency: hand-written CSS variables without a generator | Values would be duplicated between TS tests and CSS; drift would be silent |
| JSON token file + generator | Extra indirection; a TypeScript module is already type-safe and importable by Node 24 |
| Native `<dialog>` | `showModal()` is absent in jsdom, making focus-trap/Escape/focus-restore untestable |
| `prefers-color-scheme`-only theming | No user override or persistence; a manual control is required |
| Theme persisted on the user profile | Requires backend/user-settings work that is out of scope for this milestone |
| Shipping the showcase in production | Expands the surface with developer tooling; gated off instead |

## Consequences

- (+) Consistent, accessible UI foundation; rebranding/localization become value
  changes, not per-component edits.
- (+) Token drift and WCAG contrast regressions are caught automatically.
- (+) New screens are fast to build and inherently themed.
- (−) A generator step and a committed generated file must stay in sync (guarded by
  the drift check).
- (−) Theming depends on JavaScript for the pre-paint decision (no-JS users get the
  light theme).
- Reversal cost: medium (components reference tokens, so removing the generator means
  inlining values).

## Verification

- `docs/architecture/frontend-design-system.md` (inventory, tokens, theming, a11y,
  responsive results).
- Tests: `src/design-tokens/tokens.contrast.test.ts`, `src/theme/theme.test.tsx`,
  component behavior tests, `src/components/a11y.test.tsx`,
  `src/showcase/showcase.test.tsx` (82 tests).
- Gates: `npm run typecheck`, `npm run lint`, `npm run tokens:check`,
  `npm run build`; CI `frontend` job (incl. token drift).
- Production bundle inspected: no showcase code or showcase-only CSS.
- Real-browser responsive check at 320/375/768/1024/1440 (0 px overflow).

## Review

Engineering + Product, at the Phase 1 gate. Revisit when i18n lands (`CP-FE-010`),
when a component is needed that the library lacks, or if token generation becomes a
maintenance burden.
