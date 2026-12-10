import type { i18n as I18nInstance } from "i18next";
import { FALLBACK_LOCALE, type LocaleCode, type Namespace } from "./catalog";
import { addNamespaceResources } from "./config";
import { namespaceLoader, type NamespaceLoader } from "./loader";

export interface EnsureNamespacesOptions {
  i18n: I18nInstance;
  locale: LocaleCode;
  namespaces: readonly Namespace[];
  loader?: NamespaceLoader;
  /** Locale whose bundles are also loaded so i18next's fallback chain works. */
  fallbackLocale?: LocaleCode;
}

/**
 * Guarantees that the given namespaces are available before a screen renders.
 *
 * - loads the requested locale's namespaces **and** the fallback locale's, so a key
 *   missing from a translation still resolves through `fallbackLng`;
 * - skips anything already in the i18next store (`hasResourceBundle`), so the
 *   i18next store is the single source of truth and no second cache can drift;
 * - concurrent callers share one in-flight load per `locale/namespace` (the loader
 *   memoises), and a failed load is retryable;
 * - rejects when a chunk cannot be loaded, so the caller can keep the previous
 *   language instead of rendering a half-translated screen.
 */
export async function ensureNamespaces({
  i18n,
  locale,
  namespaces,
  loader = namespaceLoader,
  fallbackLocale = FALLBACK_LOCALE,
}: EnsureNamespacesOptions): Promise<void> {
  const targets: LocaleCode[] = locale === fallbackLocale ? [locale] : [locale, fallbackLocale];
  const pending: Array<Promise<void>> = [];

  for (const target of targets) {
    for (const namespace of namespaces) {
      if (i18n.hasResourceBundle(target, namespace)) {
        continue;
      }
      pending.push(
        loader.loadNamespace(target, namespace).then((data) => {
          addNamespaceResources(i18n, target, namespace, data);
        }),
      );
    }
  }

  await Promise.all(pending);
}
