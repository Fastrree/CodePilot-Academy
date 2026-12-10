import { LOCALES, NAMESPACES } from "./catalog";

/** A parsed namespace resource file (JSON object). */
export type ResourceModule = Record<string, unknown>;
export type ResourceLoader = () => Promise<ResourceModule>;

/**
 * Static, build-time map from `(locale, namespace)` to a chunk loader. Vite turns
 * each matched JSON file into its own lazy chunk; nothing here is derived from user
 * input, so only files that actually exist can ever be requested (allowlist).
 */
const modules = import.meta.glob<ResourceModule>("./locales/*/*.json", {
  eager: false,
  import: "default",
});

function resourceKey(locale: string, namespace: string): string {
  return `${locale}/${namespace}`;
}

const registry = new Map<string, ResourceLoader>();
for (const locale of LOCALES) {
  for (const namespace of NAMESPACES) {
    const loader = modules[`./locales/${locale.code}/${namespace}.json`];
    if (loader) {
      registry.set(resourceKey(locale.code, namespace), loader);
    }
  }
}

/** True when a loader exists for this exact pair (registry allowlist). */
export function hasResource(locale: string, namespace: string): boolean {
  return registry.has(resourceKey(locale, namespace));
}

/** The loader for this pair, or `undefined` when it is not registered. */
export function resolveResourceLoader(locale: string, namespace: string): ResourceLoader | undefined {
  return registry.get(resourceKey(locale, namespace));
}

/** Codes that have at least one registered namespace (diagnostics/tests). */
export function registeredLocaleCodes(): readonly string[] {
  return LOCALES.map((locale) => locale.code).filter((code) =>
    NAMESPACES.some((namespace) => hasResource(code, namespace)),
  );
}
