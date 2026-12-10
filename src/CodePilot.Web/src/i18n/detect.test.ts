import { afterEach, describe, expect, it, vi } from "vitest";
import {
  detectBrowserLanguages,
  isSupportedLocale,
  normalizeLocaleTag,
  resolveLocale,
  resolveLocalePreference,
} from "./detect";

describe("locale detection", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("normalizes BCP-47 tags to base language codes", () => {
    expect(normalizeLocaleTag("tr-TR")).toBe("tr");
    expect(normalizeLocaleTag("EN_us")).toBe("en");
    expect(normalizeLocaleTag("zh-Hans-CN")).toBe("zh");
    expect(normalizeLocaleTag("   ")).toBe("");
  });

  it("accepts only supported locales", () => {
    expect(isSupportedLocale("en")).toBe(true);
    expect(isSupportedLocale("tr-TR")).toBe(true);
    expect(isSupportedLocale("de")).toBe(false);
    expect(isSupportedLocale(null)).toBe(false);
    expect(isSupportedLocale(42)).toBe(false);
  });

  it("resolves the first supported candidate, or null", () => {
    expect(resolveLocale(["de-DE", "fr", "tr-TR"])).toBe("tr");
    expect(resolveLocale(["de", "fr"])).toBeNull();
    expect(resolveLocale([])).toBeNull();
  });

  it("prefers the stored preference over the browser languages", () => {
    expect(resolveLocalePreference("tr", ["en-US"])).toBe("tr");
    expect(resolveLocalePreference("en", ["tr-TR"])).toBe("en");
  });

  it("ignores invalid stored values and falls back to browser then default", () => {
    expect(resolveLocalePreference("xx", ["tr-TR"])).toBe("tr");
    expect(resolveLocalePreference("de", ["de-DE"])).toBe("en");
    expect(resolveLocalePreference(null, ["de-DE"])).toBe("en");
    expect(resolveLocalePreference(null, [])).toBe("en");
  });

  it("reads navigator languages safely", () => {
    vi.stubGlobal("navigator", { languages: ["tr-TR", "en"], language: "tr-TR" });
    expect(detectBrowserLanguages()).toEqual(["tr-TR", "en"]);

    vi.stubGlobal("navigator", { language: "fr" });
    expect(detectBrowserLanguages()).toEqual(["fr"]);
  });

  it("never throws when navigator is unusable", () => {
    vi.stubGlobal("navigator", undefined);
    expect(detectBrowserLanguages()).toEqual([]);
  });
});
