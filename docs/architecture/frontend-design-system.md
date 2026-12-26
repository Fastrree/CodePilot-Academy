# Frontend Design System

**Last updated:** 2026-12-26
**Related:** ADR-0005 (i18n/brand/theming), ADR-0011 (design system), ADR-0015
(Blueprint Flight Manual identity — supersedes the visual language of ADR-0013
and ADR-0014, whose motion/interaction constraints remain in force), ADR-0006
(solution layout), `docs/architecture/overview.md`,
`docs/product/non-functional-requirements.md`

The design system is the visual and technical foundation every future CodePilot
Academy screen builds on: one token source, two themes plus a system preference,
and a small, accessible React component library. It contains **no product
screens** — those arrive in later milestones.

## 1. Principles

- **One source of truth** for visual values (colors, type, spacing, radius, shadow,
  motion, z-index). Values are never copy-pasted between components.
- **Native-first accessibility:** semantic HTML and platform behavior first; ARIA
  only where it adds meaning.
- **Backend-independent:** UI components carry no domain logic and no API calls.
- **Strict, typed prop APIs**; no `any`.
- **Errors are handled, never decorative:** loading, disabled, error and empty
  states are part of each component.

## 2. Structure

```
src/
  design-tokens/   tokens.ts (source) · tokens.generated.css (generated) · index.ts (JS breakpoints)
  theme/           theme.ts · ThemeProvider.tsx · ThemeToggle.tsx · index.ts
  styles/          global.css (reset + element defaults only)
  components/
    layout/        Container · Stack · Inline · Grid · Divider
    typography/    Heading · Text · Label · CodeText
    ui/            Button · IconButton · Link
    forms/         FormField · FormError · Input · Textarea · Select · Checkbox · Radio · RadioGroup · Switch
    feedback/      Alert · Badge · Spinner · Skeleton · Progress · EmptyState
    overlays/      Dialog · Tooltip · DropdownMenu
    navigation/    Tabs · Breadcrumb · Pagination
    utils/         cx · aria helpers
  showcase/        ShowcaseApp.tsx (development-only)
  test/            setup.ts · axe.ts
```

Component styling uses **CSS Modules** (`*.module.css`); every declaration
references a `--cp-*` custom property. `global.css` holds only the reset, element
defaults, focus-visible styling and the reduced-motion rule.

## 3. Design tokens

Source: `src/design-tokens/tokens.ts`. Generator:
`scripts/generate-css-tokens.mjs` → `src/design-tokens/tokens.generated.css`
(228 tokens, ADR-0015). The generated file is deterministic; `npm run tokens:check` fails on
any drift and runs in CI. **Never edit the generated CSS by hand.**

| Category | Tokens |
|---|---|
| Color (semantic, per theme) | `color-bg`, `color-surface`, `color-surface-elevated`, `color-surface-sunken`, `color-text`, `color-text-secondary`, `color-text-muted`, `color-text-inverse`, `color-border`, `color-border-strong`, `color-control-border`, `color-primary(-hover/-active/-contrast/-subtle)`, `color-accent`, `color-accent-soft`, `color-success/-warning/-danger/-info` (+ `-bg`, `-border`), `color-danger-strong`, `color-focus`, `color-overlay`, `color-selection-bg/-text`, `color-skeleton(-highlight)` |
| Brand + Blueprint/paper/ink/highlight (theme-independent) | `color-brand-navy/blue/sky`; `color-blueprint-bg(-deep/-bright)`, `color-blueprint-grid(-strong)`, `color-blueprint-border(-strong)`, `color-blueprint-text(-secondary/-muted)`, `color-blueprint-chip/-shadow`, `color-blueprint-code-{keyword,string,number,fn}`; `color-highlight(-strong)`, `color-on-highlight`, `color-highlight-text-secondary`; `color-paper-bg/sunken`, `color-paper-text(-secondary/-muted)`, `color-paper-border`; `color-ink-bg(-deep/-surface)`, `color-ink-border(-strong)`, `color-ink-text(-secondary/-muted)`, `color-ink-accent(-blue)`, `color-ink-chip/-shadow`, `color-ink-code-{keyword,string,number,fn}` |
| Typography | `font-display`, `font-sans`, `font-mono`, `font-size-xs…5xl`, `font-size-hero` (`clamp(2.6rem, 5.4vw, 5.25rem)`), `font-size-mega` (`clamp(2.75rem, 8vw, 6rem)`), `font-weight-regular…bold`, `line-height-tight…relaxed`, `letter-spacing-tight/display/poster/normal/wide/caps`, `heading-1…6-{size,line-height,weight,letter-spacing}`, `code-size` |
| Spacing | `space-0,1,2,3,4,5,6,8,10,12,16,20,24` (4px base) |
| Radius | `radius-none,sm,md,lg,xl,2xl,full` (sharpened: `sm` 0.125rem, `md` 0.25rem, `lg` 0.5rem, `xl` 0.75rem, `2xl` 1rem) |
| Shadow | `shadow-xs,sm,md,lg` (soft elevation for controls; display surfaces use hard offset shadows instead) |
| Motion | `duration-instant/fast/normal/slow`, `ease-standard/in/out`, `transition-fast/normal` |
| Z-index | `z-base,dropdown,sticky,overlay,modal,popover,tooltip,toast` |
| Layout/controls | `container-sm…xl`, `gutter(-md/-lg)`, `control-height-sm/md/lg`, `border-width(-strong)`, `focus-ring-width/offset`, `disabled-opacity` |

**Brand values are preserved** (`#101827`, `#3987F6`, `#8CC8FF`, `#F7F9FC`). The
raw brand blue stays as `color-accent` (focus/decorative); text-bearing surfaces
use an accessible shade of the same hue (`color-primary`) because white on
`#3987F6` is only 3.5:1.

**Typography (self-hosted, ADR-0013/0015).** Three variable font families are
bundled from `@fontsource-variable/*` packages imported once in `src/main.tsx` —
no external font CDN: **Space Grotesk Variable** for display headings
(`font-display`, applied to `Heading`, heavy/tight for poster type),
**Manrope Variable** for body text (`font-sans`), and **JetBrains Mono
Variable** for code and title-block/metadata labels (`font-mono`). Only latin /
latin-ext subsets are fetched for EN/TR via `unicode-range`.

**Blueprint Flight Manual identity and fixed surfaces (ADR-0015).** The visual
language is a drafting table / engineering manual: saturated **cobalt blueprint
sheets** (`color-blueprint-*`, fixed in both themes) carry grid lines, ruler
ticks and title-block metadata; warm **drafting paper** (`color-paper-*`,
fixed) carries sheets, plates and chrome; **ink-navy** (`color-ink-*`, fixed)
carries manual pages and code; **highlighter yellow** (`color-highlight-*`,
fixed) marks accents, active steps, CTA buttons and the slogan poster. Because
these surfaces stay identical in both themes, any text placed inside them must
use the matching fixed group (never theme-dependent semantic colours); the
component CSS modules override semantic `Heading`/`Text` colours inside fixed
surfaces (or pass a `--plate-*` contract to `BentoVisuals`). `tokens.contrast.test.ts`
asserts blueprint text/code, highlighter/ink, ink manual text/code, paper
sheets and selection pairs ≥ 4.5:1. Display surfaces use sharp cut-paper radii
and hard offset shadows (no gradient text, decorative glass/blur or zero-offset
halos).

**Motion and Three.js (ADR-0013/0014, retained under ADR-0015).** Landing
choreography uses dynamically imported `gsap` + `ScrollTrigger` only when
reduced motion is not requested; below-the-fold content is visible by default
and revealed on entry, and all tweens (including the optional scrub drift/
rotation on the highlighter slogan poster) live in `gsap.context` cleanup. The
landing hero includes one decorative Three.js scene
(`src/pages/landing/HeroCompass.tsx`): a **voxel "C#" block monogram** — instanced
paper blocks for the C and highlighter blocks for the #, ink edge lines, and a
drafted registration frame with corner crosshairs. It stays lazy-loaded,
skipped for reduced motion, paused off-screen/hidden-tab, fully disposed on
unmount, and silently replaced by a CSS drafting-frame fallback when WebGL is
unavailable. The scene never carries content and is hidden from assistive
technology. Headers remain static (no sticky/fixed product header).

**Interactive patterns and manual surfaces (ADR-0014 patterns, ADR-0015 look).**

- `src/pages/landing/HeroDeck.tsx` — WAI-ARIA tab set (Flight plan / Editor /
  Check; arrow keys, Home/End; panels stay mounted with `hidden`). Auto-rotation
  starts only when motion is allowed, pauses on hover/focus, has an explicit
  44×44 px pause/play toggle (WCAG 2.2.2) and stops once a tab is chosen.
  Pointer tilt/spotlight is CSS-variable driven and skipped for reduced motion
  and coarse pointers. Restyled as a paper preview sheet with a title-block
  header strip; behavior and copy are unchanged.
- `src/pages/landing/BentoVisuals.tsx` — decorative `aria-hidden` vignettes
  rendered inside four full-width manual feature plates (paper → cobalt →
  highlight → ink) through the inherited `--plate-*` custom properties; no
  bento card grid and no auto-moving marquee (static token strip stays).
- `src/pages/landing/StepsShowcase.tsx` — ink manual page with a sticky paper
  drafting-sheet preview and highlighter active step, driven by an
  `IntersectionObserver` on a 1px pixel scan line; all step copy stays visible
  in the DOM without the observer.
- `src/pages/auth/AuthCard.tsx` — shared split-screen shell: paper form on the
  left (single `h1`, unchanged labels/links) and a fixed cobalt blueprint
  showcase on the right (drafting grid, registration ring, highlighter stamp,
  ink code snippet), stacking below the form at ≤900 px.
- Dashboards reuse the ink manual continue card (drafted grid, highlighter
  offset shadow), mono title-block labels and highlighter active nav; shell
  headers use a flat cobalt masthead stripe and 2px ink rule instead of the v2
  navy gradient.
- Copy avoids glyphs missing from the latin font subsets (for example `→`);
  inline SVG icons and `·` are used instead. Landing title uses
  `landing.titleLead` + `landing.titleAccent` (EN/TR).

Breakpoints (`design-tokens/index.ts`): mobile 320, sm 480, tablet 768, desktop
1024, wide 1440. CSS media queries cannot use `var()`, so component styles use the
literal px values with a comment referencing this map.

## 4. Theming

- `ThemeMode = "light" | "dark" | "system"`.
- `ThemeProvider` (`useTheme()`) owns the preference, applies
  `document.documentElement.dataset.theme` + `color-scheme`, persists to
  `localStorage` (`codepilot.theme`) and follows OS changes while in `system` mode.
- A tiny **pre-paint script in `index.html`** applies the theme before first paint,
  so there is no theme flash. All storage/matchMedia access is wrapped so a failure
  never blocks the app.
- `ThemeToggle` is a native radio group (Light / Dark / System).
- Both themes define the **same semantic keys** (asserted by test); only shades
  change, never roles.

Deployment/ops note: theme preference is frontend-only in this milestone (not
stored on the user profile).

## 5. Component inventory

| Group | Components | Notes |
|---|---|---|
| Layout | `Container`, `Stack`, `Inline`, `Grid`, `Divider` | token gaps; `as` element override; responsive grid (`columns="auto"`) |
| Typography | `Heading`, `Text`, `Label`, `CodeText` | semantic level independent of visual size; `Label` marks required fields |
| Actions | `Button`, `IconButton`, `Link` | variants primary/secondary/outline/ghost/danger; sizes sm/md/lg; loading + disabled; `IconButton` requires `aria-label` |
| Forms | `FormField`, `FormError`, `Input`, `Textarea`, `Select`, `Checkbox`, `Radio`, `RadioGroup`, `Switch` | `FormField` owns label/hint/error ids and shares them via context; labels are never placeholders |
| Feedback | `Alert`, `Badge`, `Spinner`, `Skeleton`, `Progress`, `EmptyState` | Alert `role=alert` for warning/danger else `role=status`; decorative states are `aria-hidden` |
| Overlays | `Dialog`, `Tooltip`, `DropdownMenu` | explicit focus trap, Escape, focus restore, backdrop close; menu with arrow keys |
| Navigation | `Tabs`, `Breadcrumb`, `Pagination` | WAI-ARIA tabs pattern; `aria-current`; ellipsis ranges |

Representative APIs:

```tsx
<Button variant="danger" size="lg" loading onClick={save}>Delete</Button>

<FormField label="Email" hint="Used for sign-in." required>
  <Input type="email" autoComplete="email" />
</FormField>

<Dialog open={open} onClose={close} title="Confirm" description="This cannot be undone.">
  <Text>Are you sure?</Text>
</Dialog>
```

Only components with a real current need were built; none were added to "complete a
list". Every listed component is used by the showcase and covered by tests.

## 6. Accessibility

Target: **WCAG 2.2 AA**. Verified in this milestone:

- **Contrast:** token pairs asserted ≥ 4.5:1 (text) and ≥ 3:1 (focus indicator) for
  both themes in `tokens.contrast.test.ts`. This caught and fixed a real defect
  (light `color-danger` was 4.41:1 → darkened to `#c81e1e`).
- **Automated axe:** `axe-core` runs over form/feedback/navigation/dialog
  compositions and the showcase, in light and dark (`src/components/a11y.test.tsx`,
  `showcase.test.tsx`). It caught a heading-order defect (an `h2 → h4` jump).
- **Keyboard + focus:** keyboard tests for Button, Checkbox, Switch, Tabs,
  DropdownMenu and Dialog; `:focus-visible` ring defined globally.
- **Dialog:** focus moves in, Tab/Shift+Tab trap, Escape closes, focus returns to
  the trigger, body scroll locks.
- **Reduced motion and pause controls:** global `prefers-reduced-motion` rule
  disables animation and transitions; GSAP, the Three.js hero scene and hero
  deck auto-rotation are skipped/off under reduced motion, and the auto-rotating
  hero preview has an explicit pause/play control (WCAG 2.2.2). No new infinite
  decorative animation was added in v2 or v3.
- **Semantic HTML first:** `button`, `label`, `fieldset/legend`, `nav`, `ol`, `hr`,
  `role=switch` on a native checkbox — ARIA is used only where needed.

**Touch targets — C+ (reserved hit area).** Icon-only controls (`IconButton`,
`Pagination` previous/next and page buttons, `Alert` dismiss, `Dialog` close)
reserve a **44×44 CSS px** hit area **inside the layout** (`--cp-control-height-md`)
while the glyph keeps its size; the reserved box *is* the DOM/hit box, so
neighbouring targets never overlap and the target is never borrowed from a
neighbour. `IconButton`'s default (`size="md"`) is already 44×44.

- **Why 44×44:** it is a **comfort target**, not a WCAG requirement. WCAG 2.2 AA
  **2.5.8** requires only **24×24** (or the spacing exception); 44×44 follows the
  AAA 2.5.5 / platform guidance and is adopted as the design-system default for
  icon-only controls.
- **Not in scope:** text links, ordinary text buttons, form fields and native
  checkbox/radio (governed by their own layout and the 2.5.8 spacing exception),
  and navigation links. Controls already ≥44 are left unchanged.
- **Variants:** every `IconButton` size reserves a ≥44×44 hit target in layout.
  `size="sm"` keeps a **36×36 visible icon** centred inside the **44×44** target, so
  dense toolbars keep their visual density without a sub-44 tap target (no overlap,
  no absolute positioning).
- **Scope limit:** the 44px policy covers icon-only controls in the design system
  and the current shell; real product screens do not exist yet and will be audited
  when introduced.

The complete M39-4F results — M39-4F-001–007 fixed/verified, M39-4F-008 and
M39-4F-009 justified N/A for the current shell with re-open conditions, and the
remaining manual validations — are recorded in
[`../audit/2026-12-24-m39-4f-a11y-audit.md`](../audit/2026-12-24-m39-4f-a11y-audit.md).

**A green axe run is not proof of full conformance.** Not automated here and still
outstanding: `CP-A11Y-007` (real screen-reader pass), real OS text scaling /
200% zoom/reflow, a real Windows forced-colors/High Contrast session, longer
translations/real content density, and future product screens. `color-contrast` is
disabled in the jsdom axe runs (no layout engine) and verified separately against
the tokens; the M39-4F audit added real-browser axe + manual measurements (see the
audit report).

## 7. Responsive

Real-browser (Chromium / Firefox / WebKit, via Playwright) checks at
**320 / 375 / 768 / 1024 / 1440** for the app and the showcase: **0 px horizontal
overflow** at every combination. The code block keeps an intentional horizontal
scroller, while the tab list wraps onto additional rows at narrow widths (no
horizontal tab scrolling — M39-4F-007). Earlier screenshots were captured per width
in Chromium; the M39-4F audit added multi-engine measurements (see
[`../audit/2026-12-24-m39-4f-a11y-audit.md`](../audit/2026-12-24-m39-4f-a11y-audit.md)).

The Blueprint Flight Manual redesign (v3) was re-checked in real Chromium at
the same widths: 40 overflow checks across landing (EN/TR), login, dashboard,
curriculum (EN/TR), lesson and profile with 0 failures, 11 axe runs with 0
violations, 19 reveal elements with 0 hidden before/after scroll and a
reduced-motion pass (no canvas, rotation paused). Evidence:
[`../audit/2026-12-25-ui-redesign-verification.md`](../audit/2026-12-25-ui-redesign-verification.md),
[`../audit/2026-12-25-ui-redesign-v2-verification.md`](../audit/2026-12-25-ui-redesign-v2-verification.md),
[`../audit/2026-12-26-ui-redesign-v3-verification.md`](../audit/2026-12-26-ui-redesign-v3-verification.md).

## 8. Showcase (development only)

`ShowcaseApp` (`src/showcase/`) renders the token palette, typography scale,
spacing/radius/elevation samples, all button variants, form states, feedback
states, overlays, navigation and responsive samples.

It is reached only via `?showcase` **and only in development**
(`import.meta.env.DEV`). Because that flag is statically `false` in production
builds, the branch and the lazily imported module are removed: the production
bundle contains **no** showcase code (verified by inspecting `dist/`).

## 9. Testing

- `npm test` — Vitest + Testing Library; **251 frontend tests across 34 files**
  (behavior, keyboard, dialog focus, theme, contrast, axe, i18n, landing
  motion/scene fallback, hero deck tabs/rotation controls, auth showcase) —
  verified 2026-12-26.
- Backend tests are a separate xUnit suite (see `PROJECT_STATUS.md`); frontend and
  backend counts are never combined into one total.
- Dev-only test tooling: `axe-core` and `@testing-library/user-event` are
  **devDependencies** (not in the runtime bundle).
- `npm run typecheck` (strict), `npm run lint`, `npm run tokens:check`,
  `npm run build`.

## 10. Convention

- One component per concern; shared styling through tokens, not ad-hoc values.
- `cx(...)` for conditional class names; no styling libraries.
- No `any`; props are explicitly typed; sensible defaults everywhere.
- Components never call the backend.

## 11. Out of scope (this milestone)

Login/register screens, dashboards, curriculum/lesson pages, Monaco, AI chat,
backend integration, i18n (`CP-FE-010`), and user-profile/preference persistence.
