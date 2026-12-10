import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { THEME_STORAGE_KEY } from "../theme/theme";
import { LOCALE_STORAGE_KEY, persistLocale, readStoredLocale } from "./storage";

describe("locale storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("uses a dedicated key and leaves the theme preference untouched", () => {
    expect(LOCALE_STORAGE_KEY).toBe("codepilot.locale");

    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");
    persistLocale("tr");

    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("tr");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });

  it("round-trips a supported locale", () => {
    persistLocale("tr");
    expect(readStoredLocale()).toBe("tr");
  });

  it("normalizes a regional stored value", () => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, "tr-TR");
    expect(readStoredLocale()).toBe("tr");
  });

  it("ignores absent, unsupported and malformed values", () => {
    expect(readStoredLocale()).toBeNull();

    window.localStorage.setItem(LOCALE_STORAGE_KEY, "de");
    expect(readStoredLocale()).toBeNull();

    window.localStorage.setItem(LOCALE_STORAGE_KEY, "");
    expect(readStoredLocale()).toBeNull();
  });

  it("survives storage failures without throwing", () => {
    vi.spyOn(window.localStorage, "getItem").mockImplementation(() => {
      throw new Error("storage blocked");
    });
    vi.spyOn(window.localStorage, "setItem").mockImplementation(() => {
      throw new Error("storage blocked");
    });

    expect(readStoredLocale()).toBeNull();
    expect(() => persistLocale("tr")).not.toThrow();
  });
});
