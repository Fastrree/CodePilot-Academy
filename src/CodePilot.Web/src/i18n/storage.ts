import type { LocaleCode } from "./catalog";
import { isSupportedLocale, normalizeLocaleTag } from "./detect";

/**
 * Storage key for the language preference. Deliberately separate from the theme
 * key (`codepilot.theme`, owned by the theme module) so the two preferences stay
 * completely independent.
 */
export const LOCALE_STORAGE_KEY = "codepilot.locale";

/** Reads the persisted preference. Returns `null` when absent, invalid or blocked. */
export function readStoredLocale(): LocaleCode | null {
  try {
    const raw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return isSupportedLocale(raw) ? (normalizeLocaleTag(raw) as LocaleCode) : null;
  } catch {
    return null;
  }
}

/** Persists the preference. Storage failures never break the app. */
export function persistLocale(locale: LocaleCode): void {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    /* Ignored: the preference still applies for the current session. */
  }
}
