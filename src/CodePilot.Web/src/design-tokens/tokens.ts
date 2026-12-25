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
  "font-size-hero": "clamp(2.6rem, 5.6vw, 5rem)",
  "font-size-mega": "clamp(2.75rem, 9vw, 7rem)",

  // Typography — weights
  "font-weight-regular": "400",
  "font-weight-medium": "500",
  "font-weight-semibold": "600",
  "font-weight-bold": "700",

  // Typography — line heights
  "line-height-tight": "1.2",
  "line-height-snug": "1.35",
  "line-height-normal": "1.5",
  "line-height-relaxed": "1.7",

  // Typography — letter spacing
  "letter-spacing-tight": "-0.01em",
  "letter-spacing-display": "-0.03em",
  "letter-spacing-normal": "0",
  "letter-spacing-wide": "0.02em",
  "letter-spacing-caps": "0.08em",

  // Typography — heading scale
  "heading-1-size": "2.25rem",
  "heading-1-line-height": "1.15",
  "heading-1-weight": "700",
  "heading-1-letter-spacing": "-0.02em",
  "heading-2-size": "1.875rem",
  "heading-2-line-height": "1.2",
  "heading-2-weight": "700",
  "heading-2-letter-spacing": "-0.015em",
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

  // Radius
  "radius-none": "0",
  "radius-sm": "0.25rem",
  "radius-md": "0.5rem",
  "radius-lg": "0.75rem",
  "radius-xl": "1rem",
  "radius-2xl": "1.5rem",
  "radius-full": "9999px",

  // Shadows (minimum useful elevation levels)
  "shadow-xs": "0 1px 2px rgba(16, 24, 39, 0.06)",
  "shadow-sm": "0 1px 3px rgba(16, 24, 39, 0.1), 0 1px 2px rgba(16, 24, 39, 0.06)",
  "shadow-md": "0 4px 12px rgba(16, 24, 39, 0.1), 0 2px 4px rgba(16, 24, 39, 0.06)",
  "shadow-lg": "0 12px 32px rgba(16, 24, 39, 0.16), 0 4px 8px rgba(16, 24, 39, 0.08)",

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

  // Brand constants (theme-independent brand values; the four fixed brand colors).
  "color-brand-navy": "#101827",
  "color-brand-blue": "#3987f6",
  "color-brand-sky": "#8cc8ff",

  // Flight-deck surfaces — fixed deep-navy instrument panels used for dramatic
  // brand moments (hero, CTA band, app banners, code blocks). They stay dark in
  // BOTH themes, so every color used inside them must come from this constant
  // group (never from theme-dependent semantic tokens). Contrast is asserted in
  // `tokens.contrast.test.ts`.
  "color-flight-bg": "#0a1222",
  "color-flight-bg-deep": "#060b16",
  "color-flight-surface": "#101c31",
  "color-flight-surface-raised": "#14233d",
  "color-flight-border": "rgba(140, 200, 255, 0.2)",
  "color-flight-border-strong": "rgba(140, 200, 255, 0.44)",
  "color-flight-text": "#f3f7fd",
  "color-flight-text-secondary": "#c2d1e6",
  "color-flight-text-muted": "#93a8c6",
  "color-flight-accent": "#8cc8ff",
  "color-flight-accent-strong": "#3987f6",
  "color-flight-on-accent": "#06101f",
  "color-flight-chip": "rgba(140, 200, 255, 0.12)",
  "color-flight-grid": "rgba(140, 200, 255, 0.07)",
  "color-flight-glow": "rgba(57, 135, 246, 0.32)",
  "color-flight-glow-soft": "rgba(140, 200, 255, 0.22)",
  "color-flight-glass": "rgba(243, 247, 253, 0.06)",
  "color-flight-glass-strong": "rgba(243, 247, 253, 0.11)",
  "color-flight-grid-strong": "rgba(140, 200, 255, 0.14)",
  "color-flight-code-keyword": "#8cc8ff",
  "color-flight-code-string": "#a7e8c5",
  "color-flight-code-number": "#fcd38d",
  "color-flight-code-fn": "#d5e4ff",
  "color-flight-shadow": "rgba(0, 0, 0, 0.55)",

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
  "color-bg": "#f7f9fc",
  "color-surface": "#ffffff",
  "color-surface-elevated": "#ffffff",
  "color-surface-sunken": "#eef2f7",
  "color-text": "#101827",
  "color-text-secondary": "#475569",
  "color-text-muted": "#64748b",
  "color-text-inverse": "#ffffff",
  "color-border": "#e2e8f0",
  "color-border-strong": "#cbd5e1",
  // Form-control boundary (WCAG 2.2 AA 1.4.11). Purpose-built for the weighted
  // control edge; NOT decorative. Use `color-border`/`color-border-strong` for
  // cards, dividers and soft control chrome.
  "color-control-border": "#7d8899",
  "color-primary": "#2661b8",
  "color-primary-hover": "#1f52a0",
  "color-primary-active": "#1a4587",
  "color-primary-contrast": "#ffffff",
  "color-primary-subtle": "#eef5ff",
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
  "color-focus": "#3987f6",
  "color-overlay": "rgba(16, 24, 39, 0.55)",
  "color-selection-bg": "#8cc8ff",
  "color-skeleton": "#e2e8f0",
  "color-skeleton-highlight": "#eef2f7",
};

/** Semantic colors — dark theme (same keys as `lightTokens`). */
export const darkTokens: TokenRecord = {
  "color-bg": "#0b1120",
  "color-surface": "#101827",
  "color-surface-elevated": "#16203a",
  "color-surface-sunken": "#0b1120",
  "color-text": "#eef2f7",
  "color-text-secondary": "#c3cede",
  "color-text-muted": "#9fb0c7",
  "color-text-inverse": "#101827",
  "color-border": "rgba(255, 255, 255, 0.14)",
  "color-border-strong": "rgba(255, 255, 255, 0.26)",
  // Form-control boundary (WCAG 2.2 AA 1.4.11) — see `lightTokens`.
  "color-control-border": "#636d7c",
  "color-primary": "#7db0fa",
  "color-primary-hover": "#9cc4fb",
  "color-primary-active": "#b9d6fd",
  "color-primary-contrast": "#06101f",
  "color-primary-subtle": "#13233d",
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
  "color-focus": "#8cc8ff",
  "color-overlay": "rgba(3, 7, 18, 0.68)",
  "color-selection-bg": "#1e3a5f",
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
