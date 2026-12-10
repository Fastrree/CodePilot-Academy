import type { i18n as I18nInstance } from "i18next";
import { DEFAULT_LOCALE, type LocaleCode, type Namespace } from "./catalog";
import { createI18n } from "./config";
import { detectBrowserLanguages, resolveLocalePreference } from "./detect";
import { applyDocumentLocale } from "./document-locale";
import { namespaceLoader, type NamespaceLoader } from "./loader";
import { ensureNamespaces } from "./resources";
import { readStoredLocale } from "./storage";

/**
 * Namespaces required for the first screen. Only these are loaded before the first
 * render; everything else (other locales, `forms`, `errors`) stays lazy.
 */
export const STARTUP_NAMESPACES: readonly Namespace[] = ["common", "app"];

/** Approved priority: stored preference → browser languages → default. */
export function resolveInitialLocale(): LocaleCode {
  return resolveLocalePreference(readStoredLocale(), detectBrowserLanguages());
}

export interface PrepareI18nOptions {
  namespaces?: readonly Namespace[];
  loader?: NamespaceLoader;
  /** Overrides detection (tests). */
  initialLocale?: LocaleCode;
}

export interface I18nBootstrap {
  i18n: I18nInstance;
  locale: LocaleCode;
}

/**
 * Prepares everything the first render needs: detects the locale, loads the startup
 * namespaces and applies `lang`/`dir`. If the detected locale cannot be loaded, the
 * eagerly bundled default is used instead, so the app always opens.
 */
export async function prepareI18n(options: PrepareI18nOptions = {}): Promise<I18nBootstrap> {
  const i18n = createI18n();
  const namespaces = options.namespaces ?? STARTUP_NAMESPACES;
  const loader = options.loader ?? namespaceLoader;
  const initialLocale = options.initialLocale ?? resolveInitialLocale();

  try {
    await ensureNamespaces({ i18n, locale: initialLocale, namespaces, loader });
    await i18n.changeLanguage(initialLocale);
    applyDocumentLocale(initialLocale);
    return { i18n, locale: initialLocale };
  } catch {
    // The default locale's base bundles are always present, so the app still opens.
    await i18n.changeLanguage(DEFAULT_LOCALE);
    applyDocumentLocale(DEFAULT_LOCALE);
    return { i18n, locale: DEFAULT_LOCALE };
  }
}
