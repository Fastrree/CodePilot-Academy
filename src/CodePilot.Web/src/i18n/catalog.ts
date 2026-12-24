/**
 * Locale + namespace catalogue — the single source of truth for which languages
 * and namespaces exist. It is deliberately free of Vite/browser APIs so it can be
 * imported by both the runtime registry and the CI validation script
 * (`scripts/i18n/check-locales.ts`).
 *
 * Adding a language = add one entry to {@link LOCALES} + add the JSON files.
 * No component, hook or formatter changes are required.
 */

export interface LocaleDefinition {
  /** BCP-47 base language code (e.g. "en", "tr"). */
  readonly code: string;
  /** Name shown in the language switcher, written in that language (endonym). */
  readonly endonym: string;
  readonly dir: "ltr" | "rtl";
}

/** Supported locales. Adding an entry widens {@link LocaleCode} automatically. */
export const LOCALES = [
  { code: "en", endonym: "English", dir: "ltr" },
  { code: "tr", endonym: "Türkçe", dir: "ltr" },
] as const satisfies readonly LocaleDefinition[];

/** Translation namespaces. Adding one widens {@link Namespace} automatically. */
export const NAMESPACES = ["common", "forms", "errors", "app", "auth", "learning"] as const;

/** Used when no preference/browser language matches. Also the canonical language. */
export const DEFAULT_LOCALE = "en" as const;

/** Ultimate fallback; its `common`/`app` resources are bundled eagerly. */
export const FALLBACK_LOCALE = "en" as const;

export type LocaleCode = (typeof LOCALES)[number]["code"];
export type Namespace = (typeof NAMESPACES)[number];

/** Convenience list of supported codes (used by i18next `supportedLngs`). */
export const LOCALE_CODES: readonly string[] = LOCALES.map((locale) => locale.code);
