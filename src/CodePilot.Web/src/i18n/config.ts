import i18next, { type i18n as I18nInstance, type Resource } from "i18next";
import {
  DEFAULT_LOCALE,
  FALLBACK_LOCALE,
  LOCALE_CODES,
  NAMESPACES,
  type LocaleCode,
  type Namespace,
} from "./catalog";
import app from "./locales/en/app.json";
import common from "./locales/en/common.json";
import type { ResourceModule } from "./registry";

export type ResourceBundles = Record<string, Partial<Record<Namespace, ResourceModule>>>;

/**
 * Eagerly bundled base: the canonical fallback locale's startup namespaces only
 * (`en/common` + `en/app`). Every other language/namespace is loaded lazily, so
 * unused locales never enter the entry chunk.
 */
export const eagerResources: ResourceBundles = {
  [DEFAULT_LOCALE]: { common, app },
};

export interface CreateI18nOptions {
  /** Overrides the initial resource set (tests). */
  resources?: ResourceBundles;
  /** Warn on missing keys. Defaults to `true` in development. */
  warnOnMissingKeys?: boolean;
}

/**
 * The JSON modules are structurally validated by `npm run i18n:check`, so the cast
 * to i18next's stricter `Resource` type happens once, at this boundary.
 */
function asResource(value: ResourceBundles | ResourceModule): Resource {
  return value as Resource;
}

/**
 * i18next takes ownership of the resource object and mutates it when bundles are
 * added. Each instance therefore gets its own deep copy; otherwise instances created
 * from the shared {@link eagerResources} constant would silently share one store
 * (which also made tests interfere with each other).
 */
function cloneBundles(bundles: ResourceBundles): ResourceBundles {
  return JSON.parse(JSON.stringify(bundles)) as ResourceBundles;
}

export function createI18n(options: CreateI18nOptions = {}): I18nInstance {
  const instance = i18next.createInstance();
  const warnOnMissingKeys = options.warnOnMissingKeys ?? import.meta.env.DEV;

  void instance.init({
    resources: asResource(cloneBundles(options.resources ?? eagerResources)),
    lng: DEFAULT_LOCALE,
    fallbackLng: FALLBACK_LOCALE,
    supportedLngs: [...LOCALE_CODES],
    ns: [...NAMESPACES],
    defaultNS: "common",
    fallbackNS: "common",
    interpolation: { escapeValue: false },
    returnNull: false,
    partialBundledLanguages: true,
    // Resources are gated explicitly (ensureNamespaces before every switch), so
    // react-i18next must never suspend while a language change is in flight.
    react: { useSuspense: false },
    missingKeyHandler: warnOnMissingKeys
      ? (languages: readonly string[], namespace: string, key: string) => {
          console.warn(`[i18n] missing key "${namespace}:${key}" for ${languages.join(", ")}`);
        }
      : undefined,
  });

  return instance;
}

/** Adds a lazily loaded namespace bundle to a language (deep merge, overwrite). */
export function addNamespaceResources(
  instance: I18nInstance,
  locale: LocaleCode,
  namespace: Namespace,
  data: ResourceModule,
): void {
  instance.addResourceBundle(locale, namespace, asResource(data), true, true);
}
