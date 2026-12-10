/**
 * Theme resolution helpers (pure, side-effect free where possible).
 *
 * All browser access is guarded so a missing/blocked `localStorage` or a
 * `matchMedia` failure can never stop the app from opening.
 */

export type ThemeMode = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "codepilot.theme";

/** Selection order shown in the UI. */
export const themeModes: readonly ThemeMode[] = ["light", "dark", "system"];

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === "light" || value === "dark" || value === "system";
}

/** Reads the persisted preference; falls back to `"system"` on anything unexpected. */
export function readStoredTheme(): ThemeMode {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemeMode(raw) ? raw : "system";
  } catch {
    return "system";
  }
}

/** Persists the preference; failures are ignored (private mode, quota, etc.). */
export function persistTheme(mode: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    /* ignore — theme still applies for this session */
  }
}

/** Whether the operating system currently prefers a dark color scheme. */
export function systemPrefersDark(): boolean {
  try {
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  } catch {
    return false;
  }
}

/** Resolves a mode to a concrete theme, following the system preference for `"system"`. */
export function resolveTheme(mode: ThemeMode, prefersDark: boolean): ResolvedTheme {
  if (mode === "dark") return "dark";
  if (mode === "light") return "light";
  return prefersDark ? "dark" : "light";
}

/** Applies a resolved theme to the document (drives `--cp-*` tokens and `color-scheme`). */
export function applyThemeToDocument(theme: ResolvedTheme): void {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
}
