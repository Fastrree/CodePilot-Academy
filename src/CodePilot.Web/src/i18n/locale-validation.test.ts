import { describe, expect, it } from "vitest";
import { FALLBACK_LOCALE, LOCALES, NAMESPACES } from "./catalog";
import { pluralCategoriesFor, validateLocaleResources } from "./locale-validation";
import enApp from "./locales/en/app.json";
import enAuth from "./locales/en/auth.json";
import enCommon from "./locales/en/common.json";
import enErrors from "./locales/en/errors.json";
import enForms from "./locales/en/forms.json";
import enLearning from "./locales/en/learning.json";
import trApp from "./locales/tr/app.json";
import trAuth from "./locales/tr/auth.json";
import trCommon from "./locales/tr/common.json";
import trErrors from "./locales/tr/errors.json";
import trForms from "./locales/tr/forms.json";
import trLearning from "./locales/tr/learning.json";

const shippedResources = {
  en: { common: enCommon, forms: enForms, errors: enErrors, app: enApp, auth: enAuth, learning: enLearning },
  tr: { common: trCommon, forms: trForms, errors: trErrors, app: trApp, auth: trAuth, learning: trLearning },
};

function validateSingleLocale(
  resources: Record<string, Record<string, unknown>>,
  locales: string[] = ["en"],
) {
  return validateLocaleResources({
    locales,
    namespaces: ["common"],
    fallbackLocale: "en",
    resources,
  });
}

describe("locale validation", () => {
  it("passes the shipped en/tr catalogues", () => {
    const issues = validateLocaleResources({
      locales: LOCALES.map((locale) => locale.code),
      namespaces: [...NAMESPACES],
      fallbackLocale: FALLBACK_LOCALE,
      resources: shippedResources,
    });

    expect(issues).toEqual([]);
  });

  it("reports a missing namespace file", () => {
    const issues = validateLocaleResources({
      locales: ["en", "tr"],
      namespaces: ["common"],
      fallbackLocale: "en",
      resources: { en: { common: { a: "x" } }, tr: {} },
    });

    expect(issues.some((issue) => issue.message === "missing namespace file")).toBe(true);
  });

  it("reports empty and unsupported values", () => {
    const issues = validateSingleLocale({ en: { common: { empty: "", bad: 5 } } });
    const messages = issues.map((issue) => issue.message).join(" | ");

    expect(messages).toContain("empty translation value");
    expect(messages).toContain("unsupported value type");
  });

  it("reports key parity differences in both directions", () => {
    const issues = validateLocaleResources({
      locales: ["en", "tr"],
      namespaces: ["common"],
      fallbackLocale: "en",
      resources: {
        en: { common: { a: "x", onlyEnglish: "y" } },
        tr: { common: { a: "x", onlyTurkish: "z" } },
      },
    });

    expect(issues.some((issue) => issue.key === "onlyEnglish" && issue.message.includes("missing key"))).toBe(true);
    expect(issues.some((issue) => issue.key === "onlyTurkish" && issue.message.includes("extra key"))).toBe(true);
  });

  it("reports interpolation placeholder mismatches", () => {
    const issues = validateLocaleResources({
      locales: ["en", "tr"],
      namespaces: ["common"],
      fallbackLocale: "en",
      resources: { en: { common: { greet: "Hi {{name}}" } }, tr: { common: { greet: "Merhaba" } } },
    });

    expect(issues.some((issue) => issue.message.includes("placeholder mismatch"))).toBe(true);
  });

  it("validates plural forms against Intl.PluralRules", () => {
    const ok = validateSingleLocale({
      en: { common: { items_one: "{{count}} item", items_other: "{{count}} items" } },
    });
    expect(ok).toEqual([]);

    const missing = validateSingleLocale({ en: { common: { items_other: "{{count}} items" } } });
    expect(missing.some((issue) => issue.message.includes('missing plural form "_one"'))).toBe(true);

    const extra = validateSingleLocale({
      en: { common: { items_one: "1", items_other: "n", items_many: "many" } },
    });
    expect(extra.some((issue) => issue.message.includes('plural category "_many" is not used'))).toBe(true);
  });

  it("derives plural categories per locale from the platform", () => {
    expect(pluralCategoriesFor("en")).toContain("one");
    expect(pluralCategoriesFor("tr")).toContain("one");
    expect(pluralCategoriesFor("tr")).toContain("other");
  });
});
