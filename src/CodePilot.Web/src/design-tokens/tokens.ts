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
 * Visual world (ADR-0016, "Cobalt Studio"): a bright ice-blue studio canvas,
 * white surfaces, royal-blue panels, deep navy terminal windows, brand sky
 * accents and generous rounded geometry. The ocean (royal blue), night (navy
 * terminal), sky (brand sky) and cloud (fixed light sheet) groups are fixed
 * constants that stay the same in both themes; their contrast is asserted in
 * `tokens.contrast.test.ts`.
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
  "font-size-hero": "clamp(2.75rem, 5.6vw, 5.5rem)",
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
  "heading-1-size": "2.5rem",
  "heading-1-line-height": "1.08",
  "heading-1-weight": "700",
  "heading-1-letter-spacing": "-0.03em",
  "heading-2-size": "2rem",
  "heading-2-line-height": "1.12",
  "heading-2-weight": "700",
  "heading-2-letter-spacing": "-0.025em",
  "heading-3-size": "1.5rem",
  "heading-3-line-height": "1.22",
  "heading-3-weight": "600",
  "heading-3-letter-spacing": "-0.015em",
  "heading-4-size": "1.25rem",
  "heading-4-line-height": "1.3",
  "heading-4-weight": "600",
  "heading-5-size": "1.125rem",
  "heading-5-line-height": "1.35",
  "heading-5-weight": "600",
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

  // Radius — soft studio geometry: rounded cards, pills and generous panels.
  "radius-none": "0",
  "radius-sm": "0.375rem",
  "radius-md": "0.625rem",
  "radius-lg": "0.875rem",
  "radius-xl": "1.25rem",
  "radius-2xl": "1.75rem",
  "radius-3xl": "2.25rem",
  "radius-full": "9999px",

  // Shadows (soft, directional elevation — no glow or halo)
  "shadow-xs": "0 1px 2px rgba(16, 24, 39, 0.05)",
  "shadow-sm": "0 2px 6px rgba(16, 24, 39, 0.06), 0 1px 2px rgba(16, 24, 39, 0.04)",
  "shadow-md": "0 10px 24px -8px rgba(16, 24, 39, 0.16), 0 4px 8px -4px rgba(16, 24, 39, 0.06)",
  "shadow-lg": "0 28px 60px -24px rgba(16, 24, 39, 0.32), 0 10px 20px -10px rgba(16, 24, 39, 0.12)",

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

  // Ocean panels — royal-blue fields fixed in BOTH themes (hero preview,
  // auth showcase, slogan band, closing CTA, ocean feature plate).
  "color-ocean-bg": "#1d4ed8",
  "color-ocean-bg-deep": "#163ca8",
  "color-ocean-bg-bright": "#2563eb",
  "color-ocean-grid": "rgba(255, 255, 255, 0.12)",
  "color-ocean-grid-strong": "rgba(255, 255, 255, 0.22)",
  "color-ocean-border": "rgba(255, 255, 255, 0.32)",
  "color-ocean-border-strong": "rgba(255, 255, 255, 0.72)",
  "color-ocean-text": "#ffffff",
  "color-ocean-text-secondary": "#e0ebff",
  "color-ocean-text-muted": "#c3d6fb",
  "color-ocean-chip": "rgba(255, 255, 255, 0.14)",
  "color-ocean-shadow": "rgba(6, 18, 48, 0.42)",
  "color-ocean-accent": "#8cc8ff",
  "color-ocean-accent-ink": "#101827",
  "color-ocean-code-keyword": "#ffd580",
  "color-ocean-code-string": "#a7f3d0",
  "color-ocean-code-number": "#fecaca",
  "color-ocean-code-fn": "#ffffff",

  // Night windows — deep navy terminal/preview surfaces fixed in BOTH themes
  // (hero product preview, step console, dark feature plate, code blocks).
  "color-night-bg": "#0b1424",
  "color-night-bg-deep": "#060d18",
  "color-night-surface": "#121f36",
  "color-night-border": "rgba(217, 231, 255, 0.18)",
  "color-night-border-strong": "rgba(217, 231, 255, 0.42)",
  "color-night-text": "#f5f9ff",
  "color-night-text-secondary": "#cbd8ee",
  "color-night-text-muted": "#a6b6d1",
  "color-night-accent": "#8cc8ff",
  "color-night-accent-ink": "#101827",
  "color-night-accent-blue": "#3987f6",
  "color-night-chip": "rgba(255, 255, 255, 0.1)",
  "color-night-shadow": "rgba(0, 0, 0, 0.5)",
  "color-night-code-keyword": "#7fc0ff",
  "color-night-code-string": "#9fe8c6",
  "color-night-code-number": "#ffb8a8",
  "color-night-code-fn": "#ffffff",

  // Sky sheets — brand sky surfaces with navy text, fixed in BOTH themes
  // (sky feature plate, terminal accent pills, floating progress card).
  "color-sky-bg": "#8cc8ff",
  "color-sky-bg-soft": "#c4e2ff",
  "color-sky-bg-deep": "#6cb5f7",
  "color-sky-text": "#101827",
  "color-sky-text-secondary": "#1a2c48",
  "color-sky-text-muted": "#243b5c",
  "color-sky-border": "rgba(16, 24, 39, 0.24)",
  "color-sky-border-strong": "rgba(16, 24, 39, 0.58)",
  "color-sky-chip": "rgba(255, 255, 255, 0.45)",
  "color-sky-shadow": "rgba(16, 24, 39, 0.28)",
  "color-sky-accent": "#101827",
  "color-sky-accent-ink": "#ffffff",

  // Cloud sheets — fixed light paper-like surfaces (white feature plate and
  // other always-light cards placed inside colored sections).
  "color-cloud-bg": "#f7faff",
  "color-cloud-bg-deep": "#e7f0fc",
  "color-cloud-text": "#101827",
  "color-cloud-text-secondary": "#33445f",
  "color-cloud-text-muted": "#4c5f7d",
  "color-cloud-border": "#d0def1",
  "color-cloud-border-strong": "#9db5d6",
  "color-cloud-chip": "rgba(16, 24, 39, 0.06)",
  "color-cloud-shadow": "rgba(16, 24, 39, 0.16)",
  "color-cloud-accent": "#1e5bd0",
  "color-cloud-accent-ink": "#ffffff",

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
  // Ice studio canvas with white surfaces and royal-blue primary (ADR-0016).
  "color-bg": "#eef4fb",
  "color-surface": "#ffffff",
  "color-surface-elevated": "#ffffff",
  "color-surface-sunken": "#e2ebf6",
  "color-text": "#0e1a2e",
  "color-text-secondary": "#3a4a63",
  "color-text-muted": "#586a85",
  "color-text-inverse": "#ffffff",
  "color-border": "#d3dfef",
  "color-border-strong": "#a8bcd8",
  // Form-control boundary (WCAG 2.2 AA 1.4.11). Purpose-built for the weighted
  // control edge; NOT decorative. Use `color-border`/`color-border-strong` for
  // cards, dividers and soft control chrome.
  "color-control-border": "#6c7f9c",
  "color-primary": "#1e5bd0",
  "color-primary-hover": "#1849aa",
  "color-primary-active": "#133b8a",
  "color-primary-contrast": "#ffffff",
  "color-primary-subtle": "#e4eeff",
  "color-accent": "#3987f6",
  "color-accent-soft": "#8cc8ff",
  "color-success": "#047857",
  "color-success-bg": "#e9fbf3",
  "color-success-border": "#a7ead0",
  "color-warning": "#9a5807",
  "color-warning-bg": "#fff7e6",
  "color-warning-border": "#f5d38c",
  "color-danger": "#c02020",
  "color-danger-strong": "#991b1b",
  "color-danger-bg": "#fef0f0",
  "color-danger-border": "#f5c2c2",
  "color-info": "#0b6aa8",
  "color-info-bg": "#eaf6ff",
  "color-info-border": "#b8dcf5",
  "color-focus": "#1e5bd0",
  "color-overlay": "rgba(14, 26, 46, 0.55)",
  "color-selection-bg": "#8cc8ff",
  "color-selection-text": "#101827",
  "color-skeleton": "#dce7f5",
  "color-skeleton-highlight": "#eef4fb",
};

/** Semantic colors — dark theme (same keys as `lightTokens`). */
export const darkTokens: TokenRecord = {
  "color-bg": "#0a1120",
  "color-surface": "#101b2f",
  "color-surface-elevated": "#16243c",
  "color-surface-sunken": "#0b1526",
  "color-text": "#f2f7ff",
  "color-text-secondary": "#c4d2e8",
  "color-text-muted": "#97a9c4",
  "color-text-inverse": "#0a1120",
  "color-border": "#2a3a57",
  "color-border-strong": "#4c5f80",
  // Form-control boundary (WCAG 2.2 AA 1.4.11) — see `lightTokens`.
  "color-control-border": "#7e91ad",
  "color-primary": "#8cb9ff",
  "color-primary-hover": "#a8caff",
  "color-primary-active": "#c2dcff",
  "color-primary-contrast": "#07142b",
  "color-primary-subtle": "#152b52",
  "color-accent": "#3987f6",
  "color-accent-soft": "#8cc8ff",
  "color-success": "#6ee7b7",
  "color-success-bg": "#0f2f28",
  "color-success-border": "#1f5e4d",
  "color-warning": "#fcd34d",
  "color-warning-bg": "#322412",
  "color-warning-border": "#6b4a16",
  "color-danger": "#fca5a5",
  "color-danger-strong": "#f87171",
  "color-danger-bg": "#38191c",
  "color-danger-border": "#7c2b30",
  "color-info": "#7dd3fc",
  "color-info-bg": "#0d2938",
  "color-info-border": "#1e5675",
  "color-focus": "#8cc8ff",
  "color-overlay": "rgba(3, 7, 16, 0.72)",
  "color-selection-bg": "#2a50c8",
  "color-selection-text": "#ffffff",
  "color-skeleton": "#1c2b45",
  "color-skeleton-highlight": "#2a3d5f",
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
