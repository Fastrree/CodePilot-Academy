/**
 * i18n public surface. Import from here rather than from individual modules.
 *
 * This milestone (4a) delivers the foundation: catalogue, detection, storage,
 * the lazy registry/loader, i18next configuration and locale validation. The React
 * provider, first-render gate and UI integration land in later sub-phases.
 */

export {
  DEFAULT_LOCALE,
  FALLBACK_LOCALE,
  LOCALE_CODES,
  LOCALES,
  NAMESPACES,
} from "./catalog";
export type { LocaleCode, LocaleDefinition, Namespace } from "./catalog";

export {
  detectBrowserLanguages,
  isSupportedLocale,
  normalizeLocaleTag,
  resolveLocale,
  resolveLocalePreference,
} from "./detect";

export { LOCALE_STORAGE_KEY, persistLocale, readStoredLocale } from "./storage";

export { hasResource, registeredLocaleCodes, resolveResourceLoader } from "./registry";
export type { ResourceLoader, ResourceModule } from "./registry";

export { createNamespaceLoader, namespaceLoader } from "./loader";
export type { NamespaceLoader, ResourceResolver } from "./loader";

export { addNamespaceResources, createI18n, eagerResources } from "./config";
export type { CreateI18nOptions, ResourceBundles } from "./config";

export { applyDocumentLocale, localeDirection } from "./document-locale";

export { ensureNamespaces } from "./resources";
export type { EnsureNamespacesOptions } from "./resources";

export { STARTUP_NAMESPACES, prepareI18n, resolveInitialLocale } from "./bootstrap";
export type { I18nBootstrap, PrepareI18nOptions } from "./bootstrap";

export { LocaleProvider, useLocale } from "./LocaleProvider";
export type { LocaleContextValue, LocaleErrorCode, LocaleProviderProps } from "./LocaleProvider";

export { SPLASH_ELEMENT_ID, removeSplash } from "./splash";
