import { DEFAULT_LOCALE, LOCALES, type LocaleCode } from "./catalog";

const SUPPORTED: ReadonlySet<string> = new Set(LOCALES.map((locale) => locale.code));

/**
 * Reduces a BCP-47 tag to its base language code: `"tr-TR"` → `"tr"`,
 * `"en_US"` → `"en"`, `"zh-Hans-CN"` → `"zh"`.
 */
export function normalizeLocaleTag(tag: string): string {
  const [base = ""] = tag.trim().toLowerCase().split(/[-_]/);
  return base;
}

/** True when the value maps to a supported locale (exact base-code match). */
export function isSupportedLocale(value: unknown): value is LocaleCode {
  return typeof value === "string" && SUPPORTED.has(normalizeLocaleTag(value));
}

/** First candidate (in priority order) that maps to a supported locale, or `null`. */
export function resolveLocale(candidates: readonly string[]): LocaleCode | null {
  for (const candidate of candidates) {
    const base = normalizeLocaleTag(candidate);
    if (SUPPORTED.has(base)) {
      return base as LocaleCode;
    }
  }
  return null;
}

/**
 * Applies the approved priority: an explicit stored preference wins over the
 * browser languages, and the default locale is the final fallback. An invalid or
 * unsupported stored value is ignored.
 */
export function resolveLocalePreference(
  stored: string | null,
  browserLanguages: readonly string[],
): LocaleCode {
  if (stored !== null && isSupportedLocale(stored)) {
    return normalizeLocaleTag(stored) as LocaleCode;
  }
  return resolveLocale(browserLanguages) ?? DEFAULT_LOCALE;
}

/** Browser language preferences, most-specific first. Never throws. */
export function detectBrowserLanguages(): readonly string[] {
  try {
    const { languages, language } = navigator;
    if (Array.isArray(languages) && languages.length > 0) {
      return languages;
    }
    return language ? [language] : [];
  } catch {
    return [];
  }
}
