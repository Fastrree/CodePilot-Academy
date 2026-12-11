import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { STARTUP_NAMESPACES, prepareI18n, resolveInitialLocale } from "./bootstrap";
import { createNamespaceLoader } from "./loader";
import trApp from "./locales/tr/app.json";
import trCommon from "./locales/tr/common.json";
import type { ResourceModule } from "./registry";
import { LOCALE_STORAGE_KEY } from "./storage";

const trModules: Record<string, ResourceModule> = { "tr/common": trCommon, "tr/app": trApp };

function loaderFor(modules: Record<string, ResourceModule>) {
  return createNamespaceLoader((locale, namespace) => {
    const module = modules[`${locale}/${namespace}`];
    return module ? async () => module : undefined;
  });
}

describe("i18n bootstrap", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute("lang");
    document.documentElement.removeAttribute("dir");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("declares the namespaces required for the first screen", () => {
    expect(STARTUP_NAMESPACES).toEqual(["common", "app"]);
  });

  it("resolves the initial locale as stored > browser > default", () => {
    vi.stubGlobal("navigator", { languages: ["tr-TR", "en"], language: "tr-TR" });
    expect(resolveInitialLocale()).toBe("tr");

    window.localStorage.setItem(LOCALE_STORAGE_KEY, "en");
    expect(resolveInitialLocale()).toBe("en");

    window.localStorage.setItem(LOCALE_STORAGE_KEY, "de");
    vi.stubGlobal("navigator", { languages: ["de-DE"], language: "de-DE" });
    expect(resolveInitialLocale()).toBe("en");
  });

  it("resolves the first-open locale from storage and the browser", () => {
    const cases: Array<{ stored: string | null; browser: string; expected: string }> = [
      { stored: "tr", browser: "en-US", expected: "tr" },
      { stored: "en", browser: "tr-TR", expected: "en" },
      { stored: null, browser: "tr-TR", expected: "tr" },
      { stored: null, browser: "en-US", expected: "en" },
      { stored: null, browser: "de-DE", expected: "en" },
      { stored: "xx", browser: "tr-TR", expected: "tr" },
      { stored: "xx", browser: "de-DE", expected: "en" },
    ];

    for (const scenario of cases) {
      window.localStorage.clear();
      if (scenario.stored !== null) {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, scenario.stored);
      }
      vi.stubGlobal("navigator", { languages: [scenario.browser], language: scenario.browser });

      expect(
        resolveInitialLocale(),
        `stored=${scenario.stored ?? "none"} browser=${scenario.browser}`,
      ).toBe(scenario.expected);
    }
  });

  it("loads the startup namespaces and applies lang/dir before returning", async () => {
    const { i18n, locale } = await prepareI18n({ initialLocale: "tr", loader: loaderFor(trModules) });

    expect(locale).toBe("tr");
    expect(i18n.language).toBe("tr");
    expect(i18n.t("common:theme.label")).toBe("Tema");
    expect(document.documentElement.lang).toBe("tr");
    expect(document.documentElement.dir).toBe("ltr");
  });

  it("falls back to the default locale when the detected locale cannot be loaded", async () => {
    const failing = createNamespaceLoader(() => async () => {
      throw new Error("chunk failed");
    });

    const { i18n, locale } = await prepareI18n({ initialLocale: "tr", loader: failing });

    expect(locale).toBe("en");
    expect(i18n.language).toBe("en");
    expect(i18n.t("app:slogan")).toBe("Learn. Build. Master.");
    expect(document.documentElement.lang).toBe("en");
  });
});
