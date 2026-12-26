/**
 * CodePilot Academy design tokens — the single source of truth.
 *
 * Values live here only; `scripts/generate-css-tokens.mjs` turns them into
 * `tokens.generated.css` (`--cp-*` custom properties). Never edit the generated
 * CSS by hand — change these values and run `npm run tokens:build`.
 *
 * Brand values (fixed): midnight navy #101827, blue #3987F6, accent #8CC8FF,
 * light background #F7F9FC. Accessible shades are derived from the brand hue for
 * text-bearing surfaces (see `color-primary`); the raw brand blue stays the accent.
 *
 * Visual world (ADR-0015, "Blueprint Flight Manual"): saturated cobalt blueprint
 * sheets, drafting paper, highlighter yellow annotation and ink-navy manual
 * pages. Blueprint/highlight/ink groups are fixed constants that stay the same
 * in both themes; their contrast is asserted in `tokens.contrast.test.ts`.
 */

export type TokenRecord = Readonly<Record<string, string>>;

/** Theme-independent tokens: typography, spacing, radius, shadows, motion, z-index, layout. */
export const globalTokens: TokenRecord = {
  // Typography — families (self-hosted variable fonts; display / body / mono).
  "font-display":
    '"Space Grotesk Variable", "Space Grotesk", "Manrope Variable", system-ui, -apple-system, "Segoe UI", sans-serif',
  "font-sans":
    '"Manrope Variable", "Manrope", system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  "font-mono":
    '"JetBrains Mono Variable", "JetBrains Mono", "Cascadia Code", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace',

  // Typography — sizes
  "font-size-xs": "0.75rem",
  "font-size-sm": "0.875rem",
  "font-size-md": "1rem",
  "font-size-lg": "1.125rem",
  "font-size-xl": "1.25rem",
  "font-size-2xl": "1.5rem",
  "font-size-3xl": "1.875rem",
  "font-size-4xl": "2.25rem",
  "font-size-5xl": "3rem",
  "font-size-hero": "clamp(2.6rem, 5.4vw, 5.25rem)",
  "font-size-mega": "clamp(2.75rem, 8vw, 6rem)",

  // Typography — weights
  "font-weight-regular": "400",
  "font-weight-medium": "500",
  "font-weight-semibold": "600",
  "font-weight-bold": "700",

  // Typography — line heights
  "line-height-tight": "1.1",
  "line-height-snug": "1.35",
  "line-height-normal": "1.5",
  "line-height-relaxed": "1.7",

  // Typography — letter spacing
  "letter-spacing-tight": "-0.01em",
  "letter-spacing-display": "-0.03em",
  "letter-spacing-poster": "-0.04em",
  "letter-spacing-normal": "0",
  "letter-spacing-wide": "0.02em",
  "letter-spacing-caps": "0.08em",

  // Typography — heading scale
  "heading-1-size": "2.25rem",
  "heading-1-line-height": "1.12",
  "heading-1-weight": "700",
  "heading-1-letter-spacing": "-0.025em",
  "heading-2-size": "1.875rem",
  "heading-2-line-height": "1.15",
  "heading-2-weight": "700",
  "heading-2-letter-spacing": "-0.02em",
  "heading-3-size": "1.5rem",
  "heading-3-line-height": "1.25",
  "heading-3-weight": "600",
  "heading-3-letter-spacing": "-0.01em",
  "heading-4-size": "1.25rem",
  "heading-4-line-height": "1.3",
  "heading-4-weight": "600",
  "heading-4-letter-spacing": "-0.005em",
  "heading-5-size": "1.125rem",
  "heading-5-line-height": "1.35",
  "heading-5-weight": "600",
  "heading-5-letter-spacing": "0",
  "heading-6-size": "1rem",
  "heading-6-line-height": "1.4",
  "heading-6-weight": "600",
  "heading-6-letter-spacing": "0.01em",
  "code-size": "0.9em",

  // Spacing scale
  "space-0": "0",
  "space-1": "0.25rem",
  "space-2": "0.5rem",
  "space-3": "0.75rem",
  "space-4": "1rem",
  "space-5": "1.25rem",
  "space-6": "1.5rem",
  "space-8": "2rem",
  "space-10": "2.5rem",
  "space-12": "3rem",
  "space-16": "4rem",
  "space-20": "5rem",
  "space-24": "6rem",

  // Radius — sharpen the product geometry toward drafted, cut-paper corners.
  "radius-none": "0",
  "radius-sm": "0.125rem",
  "radius-md": "0.25rem",
  "radius-lg": "0.5rem",
  "radius-xl": "0.75rem",
  "radius-2xl": "1rem",
  "radius-full": "9999px",

  // Shadows (minimum useful elevation levels)
  "shadow-xs": "0 1px 2px rgba(16, 24, 39, 0.06)",
  "shadow-sm": "0 2px 4px rgba(16, 24, 39, 0.08), 0 1px 2px rgba(16, 24, 39, 0.06)",
  "shadow-md": "0 6px 16px -4px rgba(16, 24, 39, 0.14), 0 2px 4px rgba(16, 24, 39, 0.06)",
  "shadow-lg": "0 18px 44px -16px rgba(16, 24, 39, 0.28), 0 6px 14px -6px rgba(16, 24, 39, 0.12)",

  // Motion
  "duration-instant": "0ms",
  "duration-fast": "120ms",
  "duration-normal": "200ms",
  "duration-slow": "320ms",
  "ease-standard": "cubic-bezier(0.2, 0, 0, 1)",
  "ease-in": "cubic-bezier(0.4, 0, 1, 1)",
  "ease-out": "cubic-bezier(0, 0, 0.2, 1)",
  "transition-fast": "120ms cubic-bezier(0.2, 0, 0, 1)",
  "transition-normal": "200ms cubic-bezier(0.2, 0, 0, 1)",

  // Brand constants (theme-independent brand values; the fixed brand colors).
  "color-brand-navy": "#101827",
  "color-brand-blue": "#3987f6",
  "color-brand-sky": "#8cc8ff",

  // Blueprint sheets — saturated cobalt fields fixed in BOTH themes (hero, auth
  // showcase, closing CTA). Every color used inside them must come from this
  // group or the highlight group, never from theme-dependent semantic tokens.
  "color-blueprint-bg": "#1b3fd1",
  "color-blueprint-bg-deep": "#102c9c",
  "color-blueprint-bg-bright": "#2a4fe0",
  "color-blueprint-grid": "rgba(247, 244, 234, 0.12)",
  "color-blueprint-grid-strong": "rgba(247, 244, 234, 0.26)",
  "color-blueprint-border": "rgba(247, 244, 234, 0.34)",
  "color-blueprint-border-strong": "rgba(247, 244, 234, 0.72)",
  "color-blueprint-text": "#faf7ee",
  "color-blueprint-text-secondary": "#d6ddff",
  "color-blueprint-text-muted": "#b9c5fb",
  "color-blueprint-chip": "rgba(247, 244, 234, 0.14)",
  "color-blueprint-shadow": "rgba(4, 10, 36, 0.45)",
  "color-blueprint-code-keyword": "#ffd43b",
  "color-blueprint-code-string": "#c8f5d8",
  "color-blueprint-code-number": "#ffd0b8",
  "color-blueprint-code-fn": "#ffffff",

  // Highlighter yellow — annotation marks and full poster bands, fixed in both themes.
  "color-highlight": "#ffd43b",
  "color-highlight-strong": "#ffc21f",
  "color-on-highlight": "#101827",
  "color-highlight-text-secondary": "#3f3413",

  // Drafting paper — fixed light sheets placed on blueprint/ink panels (hero
  // preview sheet, lesson draft sheet). Always light in both themes so content
  // on top of a cobalt or ink field stays readable regardless of theme.
  "color-paper-bg": "#fbf9f3",
  "color-paper-sunken": "#ece7da",
  "color-paper-text": "#101827",
  "color-paper-text-secondary": "#3c475c",
  "color-paper-text-muted": "#5a6579",
  "color-paper-border": "#cfc8b8",

  // Ink manual pages — deep navy pages fixed in BOTH themes (steps section,
  // footer, code blocks, dashboard continue card).
  "color-ink-bg": "#0b1226",
  "color-ink-bg-deep": "#070c1a",
  "color-ink-surface": "#111b36",
  "color-ink-border": "rgba(247, 244, 234, 0.18)",
  "color-ink-border-strong": "rgba(247, 244, 234, 0.4)",
  "color-ink-text": "#f7f4ea",
  "color-ink-text-secondary": "#c7cee2",
  "color-ink-text-muted": "#a0aac4",
  "color-ink-accent": "#ffd43b",
  "color-ink-accent-blue": "#8cc8ff",
  "color-ink-chip": "rgba(247, 244, 234, 0.12)",
  "color-ink-shadow": "rgba(0, 0, 0, 0.45)",
  "color-ink-code-keyword": "#ffd43b",
  "color-ink-code-string": "#a7e8c5",
  "color-ink-code-number": "#ffb59e",
  "color-ink-code-fn": "#e6ebf5",

  // Z-index scale
  "z-base": "0",
  "z-dropdown": "1000",
  "z-sticky": "1100",
  "z-overlay": "1200",
  "z-modal": "1300",
  "z-popover": "1400",
  "z-tooltip": "1500",
  "z-toast": "1600",

  // Layout / controls
  "container-sm": "40rem",
  "container-md": "48rem",
  "container-lg": "64rem",
  "container-xl": "80rem",
  "gutter": "1rem",
  "gutter-md": "1.5rem",
  "gutter-lg": "2rem",
  "control-height-sm": "2.25rem",
  "control-height-md": "2.75rem",
  "control-height-lg": "3rem",
  "border-width": "1px",
  "border-width-strong": "2px",
  "focus-ring-width": "2px",
  "focus-ring-offset": "2px",
  "disabled-opacity": "0.55",
};

/**
 * Semantic colors — light theme. `darkTokens` must define the same keys so every
 * semantic token keeps its meaning in both themes (only shades change, never roles).
 */
export const lightTokens: TokenRecord = {
  // Drafting paper: warm off-white sheets with ink-navy type (ADR-0015).
  "color-bg": "#f3f0e7",
  "color-surface": "#fbf9f3",
  "color-surface-elevated": "#ffffff",
  "color-surface-sunken": "#e8e3d6",
  "color-text": "#101827",
  "color-text-secondary": "#3c475c",
  "color-text-muted": "#5a6579",
  "color-text-inverse": "#ffffff",
  "color-border": "#d6d0c2",
  "color-border-strong": "#b5ae9c",
  // Form-control boundary (WCAG 2.2 AA 1.4.11). Purpose-built for the weighted
  // control edge; NOT decorative. Use `color-border`/`color-border-strong` for
  // cards, dividers and soft control chrome.
  "color-control-border": "#7a7566",
  "color-primary": "#1b3fd1",
  "color-primary-hover": "#1534b3",
  "color-primary-active": "#102a96",
  "color-primary-contrast": "#ffffff",
  "color-primary-subtle": "#e6eaff",
  "color-accent": "#3987f6",
  "color-accent-soft": "#8cc8ff",
  "color-success": "#047857",
  "color-success-bg": "#ecfdf5",
  "color-success-border": "#a7f3d0",
  "color-warning": "#b45309",
  "color-warning-bg": "#fffbeb",
  "color-warning-border": "#fde68a",
  "color-danger": "#c81e1e",
  "color-danger-strong": "#991b1b",
  "color-danger-bg": "#fef2f2",
  "color-danger-border": "#fecaca",
  "color-info": "#0369a1",
  "color-info-bg": "#f0f9ff",
  "color-info-border": "#bae6fd",
  "color-focus": "#1b3fd1",
  "color-overlay": "rgba(16, 24, 39, 0.55)",
  "color-selection-bg": "#ffd43b",
  "color-selection-text": "#101827",
  "color-skeleton": "#e3ddcf",
  "color-skeleton-highlight": "#efebe0",
};

/** Semantic colors — dark theme (same keys as `lightTokens`). */
export const darkTokens: TokenRecord = {
  "color-bg": "#080e1f",
  "color-surface": "#0e1730",
  "color-surface-elevated": "#14203f",
  "color-surface-sunken": "#0a1226",
  "color-text": "#f4f1e8",
  "color-text-secondary": "#c4cce0",
  "color-text-muted": "#96a3c2",
  "color-text-inverse": "#101827",
  "color-border": "rgba(244, 241, 232, 0.14)",
  "color-border-strong": "rgba(244, 241, 232, 0.3)",
  // Form-control boundary (WCAG 2.2 AA 1.4.11) — see `lightTokens`.
  "color-control-border": "#74809b",
  "color-primary": "#8cb4ff",
  "color-primary-hover": "#a9c8ff",
  "color-primary-active": "#c4d9ff",
  "color-primary-contrast": "#07102a",
  "color-primary-subtle": "#15254d",
  "color-accent": "#3987f6",
  "color-accent-soft": "#8cc8ff",
  "color-success": "#6ee7b7",
  "color-success-bg": "#10312a",
  "color-success-border": "#1e5e4c",
  "color-warning": "#fcd34d",
  "color-warning-bg": "#332312",
  "color-warning-border": "#6b4a16",
  "color-danger": "#fca5a5",
  "color-danger-strong": "#f87171",
  "color-danger-bg": "#3a1a1a",
  "color-danger-border": "#7f2a2a",
  "color-info": "#7dd3fc",
  "color-info-bg": "#0e2a3a",
  "color-info-border": "#1e5675",
  "color-focus": "#ffd43b",
  "color-overlay": "rgba(3, 7, 18, 0.68)",
  "color-selection-bg": "#2a49c9",
  "color-selection-text": "#ffffff",
  "color-skeleton": "#1e293b",
  "color-skeleton-highlight": "#334155",
};

/**
 * Breakpoints (px) — needed from JavaScript. CSS media queries cannot use `var()`,
 * so component styles use these literal values with a comment referencing this map.
 */
export const breakpoints = {
  mobile: 320,
  sm: 480,
  tablet: 768,
  desktop: 1024,
  wide: 1440,
} as const;
