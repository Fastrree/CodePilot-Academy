/**
 * Locale catalogue validation — pure, dependency-free logic shared by the unit
 * tests and the CI script (`scripts/i18n/check-locales.ts`).
 *
 * Enforced rules:
 * - every locale defines every namespace (no partial languages);
 * - keys match the fallback locale exactly (no missing/extra keys);
 * - interpolation placeholders match for every key;
 * - plural forms exist for exactly the categories `Intl.PluralRules` reports for
 *   that locale (so future languages are validated without hardcoding);
 * - values are non-empty strings (no empty objects/arrays/nulls).
 */

export interface LocaleValidationInput {
  locales: readonly string[];
  namespaces: readonly string[];
  fallbackLocale: string;
  /** `resources[locale][namespace]` = parsed JSON; a missing entry means the file is absent. */
  resources: Record<string, Record<string, unknown> | undefined>;
}

export interface ValidationIssue {
  locale: string;
  namespace?: string;
  key?: string;
  message: string;
}

const PLURAL_SUFFIXES = ["zero", "one", "two", "few", "many", "other"] as const;
const PLURAL_SUFFIX_SET: ReadonlySet<string> = new Set(PLURAL_SUFFIXES);
const PLACEHOLDER_RE = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;

/** Plural categories used by a locale, straight from the platform (`Intl`). */
export function pluralCategoriesFor(locale: string): readonly string[] {
  return new Intl.PluralRules(locale).resolvedOptions().pluralCategories;
}

function pluralSuffixOf(key: string): string | null {
  const index = key.lastIndexOf("_");
  if (index < 0) {
    return null;
  }
  const suffix = key.slice(index + 1);
  return PLURAL_SUFFIX_SET.has(suffix) ? suffix : null;
}

function placeholdersOf(value: string): string {
  return Array.from(value.matchAll(PLACEHOLDER_RE), (match) => match[1]).sort().join(",");
}

function collectStrings(
  value: unknown,
  prefix: string,
  out: Map<string, string>,
  issues: ValidationIssue[],
  locale: string,
  namespace: string,
): void {
  if (typeof value === "string") {
    if (value.trim() === "") {
      issues.push({ locale, namespace, key: prefix, message: "empty translation value" });
    }
    out.set(prefix, value);
    return;
  }

  if (Array.isArray(value)) {
    issues.push({ locale, namespace, key: prefix, message: "arrays are not allowed in locale files" });
    return;
  }

  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 0) {
      issues.push({ locale, namespace, key: prefix, message: "empty object" });
    }
    for (const [childKey, childValue] of entries) {
      collectStrings(childValue, prefix ? `${prefix}.${childKey}` : childKey, out, issues, locale, namespace);
    }
    return;
  }

  issues.push({
    locale,
    namespace,
    key: prefix,
    message: `unsupported value type: ${value === null ? "null" : typeof value}`,
  });
}

export function validateLocaleResources(input: LocaleValidationInput): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const strings: Record<string, Record<string, Map<string, string>>> = {};

  if (!input.locales.includes(input.fallbackLocale)) {
    issues.push({ locale: input.fallbackLocale, message: "fallback locale is not in the locale list" });
  }

  for (const locale of input.locales) {
    strings[locale] = {};
    for (const namespace of input.namespaces) {
      const data = input.resources[locale]?.[namespace];
      if (data === undefined || data === null) {
        issues.push({ locale, namespace, message: "missing namespace file" });
        continue;
      }
      if (typeof data !== "object" || Array.isArray(data)) {
        issues.push({ locale, namespace, message: "namespace must be a JSON object" });
        continue;
      }

      const keys = new Map<string, string>();
      collectStrings(data, "", keys, issues, locale, namespace);
      strings[locale][namespace] = keys;
    }
  }

  const fallbackStrings = strings[input.fallbackLocale] ?? {};

  for (const locale of input.locales) {
    if (locale === input.fallbackLocale) {
      continue;
    }
    for (const namespace of input.namespaces) {
      const reference = fallbackStrings[namespace];
      const target = strings[locale]?.[namespace];
      if (!reference || !target) {
        continue;
      }

      for (const key of reference.keys()) {
        if (!target.has(key)) {
          issues.push({ locale, namespace, key, message: "missing key (present in fallback locale)" });
        }
      }
      for (const key of target.keys()) {
        if (!reference.has(key)) {
          issues.push({ locale, namespace, key, message: "extra key (not present in fallback locale)" });
        }
      }
      for (const [key, value] of reference) {
        const other = target.get(key);
        if (other === undefined) {
          continue;
        }
        const expected = placeholdersOf(value);
        const actual = placeholdersOf(other);
        if (expected !== actual) {
          issues.push({
            locale,
            namespace,
            key,
            message: `placeholder mismatch: fallback has [${expected}] but ${locale} has [${actual}]`,
          });
        }
      }
    }
  }

  for (const locale of input.locales) {
    const required = new Set(pluralCategoriesFor(locale));
    for (const namespace of input.namespaces) {
      const keys = strings[locale]?.[namespace];
      if (!keys) {
        continue;
      }

      const groups = new Map<string, Set<string>>();
      for (const key of keys.keys()) {
        const suffix = pluralSuffixOf(key);
        if (!suffix) {
          continue;
        }
        const base = key.slice(0, key.length - suffix.length - 1);
        const suffixes = groups.get(base) ?? new Set<string>();
        suffixes.add(suffix);
        groups.set(base, suffixes);
      }

      for (const [base, suffixes] of groups) {
        for (const suffix of suffixes) {
          if (!required.has(suffix)) {
            issues.push({
              locale,
              namespace,
              key: `${base}_${suffix}`,
              message: `plural category "_${suffix}" is not used by locale "${locale}"`,
            });
          }
        }
        for (const category of required) {
          if (!suffixes.has(category)) {
            issues.push({
              locale,
              namespace,
              key: base,
              message: `missing plural form "_${category}" required by locale "${locale}"`,
            });
          }
        }
      }
    }
  }

  return issues;
}
