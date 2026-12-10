import { type i18n as I18nInstance } from "i18next";
import { describe, expect, it } from "vitest";
import { addNamespaceResources, createI18n } from "./config";
import enForms from "./locales/en/forms.json";
import trApp from "./locales/tr/app.json";
import trCommon from "./locales/tr/common.json";
import trErrors from "./locales/tr/errors.json";
import trForms from "./locales/tr/forms.json";

/** Narrow escape hatch for runtime-only assertions (keys outside the typed catalogue). */
function rawTranslate(instance: I18nInstance, key: string, options?: Record<string, unknown>): string {
  const translate = instance.t as unknown as (k: string, o?: Record<string, unknown>) => string;
  return translate(key, options);
}

function addTurkish(instance: I18nInstance): void {
  addNamespaceResources(instance, "tr", "app", trApp);
  addNamespaceResources(instance, "tr", "common", trCommon);
  addNamespaceResources(instance, "tr", "forms", trForms);
  addNamespaceResources(instance, "tr", "errors", trErrors);
}

describe("i18next configuration", () => {
  it("starts in the default locale with the eager base bundled", () => {
    const instance = createI18n({ warnOnMissingKeys: false });

    expect(instance.language).toBe("en");
    expect(instance.t("app:slogan")).toBe("Learn. Build. Master.");
    expect(instance.t("common:theme.dark")).toBe("Dark");
  });

  it("interpolates values", () => {
    const instance = createI18n({ warnOnMissingKeys: false });

    expect(instance.t("app:health.status", { status: "healthy", service: "CodePilot.Api" })).toBe(
      "API: healthy · CodePilot.Api",
    );
  });

  it("switches to Turkish once its resources are added", async () => {
    const instance = createI18n({ warnOnMissingKeys: false });
    addTurkish(instance);

    await instance.changeLanguage("tr");

    expect(instance.language).toBe("tr");
    expect(instance.t("app:slogan")).toBe("Öğren. Geliştir. Ustalaş.");
    expect(instance.t("common:theme.dark")).toBe("Koyu");
  });

  it("falls back to the fallback locale for missing keys instead of crashing", () => {
    const instance = createI18n({ warnOnMissingKeys: false });

    expect(instance.exists("app:doesNotExist")).toBe(false);
    expect(rawTranslate(instance, "app:doesNotExist")).toContain("doesNotExist");
  });

  it("pluralizes using Intl plural rules (after the lazy namespace is added)", () => {
    const instance = createI18n({ warnOnMissingKeys: false });
    addNamespaceResources(instance, "en", "forms", enForms);

    expect(instance.t("forms:units.lessons", { count: 1 })).toBe("1 lesson");
    expect(instance.t("forms:units.lessons", { count: 3 })).toBe("3 lessons");
  });

  it("pluralizes in Turkish after switching", async () => {
    const instance = createI18n({ warnOnMissingKeys: false });
    addNamespaceResources(instance, "tr", "forms", trForms);

    await instance.changeLanguage("tr");

    expect(instance.t("forms:units.lessons", { count: 1 })).toBe("1 ders");
    expect(instance.t("forms:units.lessons", { count: 3 })).toBe("3 ders");
  });
});
