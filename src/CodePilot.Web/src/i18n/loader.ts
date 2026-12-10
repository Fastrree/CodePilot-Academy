import { FALLBACK_LOCALE, type LocaleCode, type Namespace } from "./catalog";
import { resolveResourceLoader, type ResourceLoader, type ResourceModule } from "./registry";

export interface NamespaceLoader {
  /** Loads one namespace, deduplicated per locale+namespace. */
  loadNamespace(locale: LocaleCode, namespace: Namespace): Promise<ResourceModule>;
  /** Ensures every namespace in the list is loaded (in parallel). */
  loadNamespaces(locale: LocaleCode, namespaces: readonly Namespace[]): Promise<void>;
  /** Drops the in-flight cache (used by tests). */
  clearCache(): void;
}

export type ResourceResolver = (locale: string, namespace: string) => ResourceLoader | undefined;

/**
 * Builds a namespace loader over an injectable resolver. The resolver is the
 * allowlist: only pairs it knows about can be requested.
 *
 * Guarantees:
 * - one in-flight promise per `locale/namespace` (no duplicate work);
 * - a pair missing for the requested locale falls back to the fallback locale;
 * - when neither exists it resolves to `{}`, so a missing file never crashes the app;
 * - a rejected load is evicted from the cache so a retry can succeed.
 */
export function createNamespaceLoader(
  resolve: ResourceResolver,
  fallbackLocale: LocaleCode = FALLBACK_LOCALE,
): NamespaceLoader {
  const cache = new Map<string, Promise<ResourceModule>>();

  const loadNamespace = (locale: LocaleCode, namespace: Namespace): Promise<ResourceModule> => {
    const key = `${locale}/${namespace}`;
    const cached = cache.get(key);
    if (cached) {
      return cached;
    }

    const promise = (async () => {
      const loader = resolve(locale, namespace) ?? resolve(fallbackLocale, namespace);
      return loader ? loader() : {};
    })();

    cache.set(key, promise);
    void promise.catch(() => cache.delete(key));
    return promise;
  };

  return {
    loadNamespace,
    async loadNamespaces(locale, namespaces) {
      await Promise.all(namespaces.map((namespace) => loadNamespace(locale, namespace)));
    },
    clearCache() {
      cache.clear();
    },
  };
}

/** Loader backed by the real build-time registry. */
export const namespaceLoader: NamespaceLoader = createNamespaceLoader(resolveResourceLoader);
