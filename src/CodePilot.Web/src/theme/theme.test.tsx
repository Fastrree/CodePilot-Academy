import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider } from "./ThemeProvider";
import { ThemeToggle } from "./ThemeToggle";
import {
  THEME_STORAGE_KEY,
  applyThemeToDocument,
  isThemeMode,
  persistTheme,
  readStoredTheme,
  resolveTheme,
  systemPrefersDark,
} from "./theme";

function stubMatchMedia(matches: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

describe("theme helpers", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.style.colorScheme = "";
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete (window as { matchMedia?: unknown }).matchMedia;
  });

  it("validates theme modes", () => {
    expect(isThemeMode("light")).toBe(true);
    expect(isThemeMode("system")).toBe(true);
    expect(isThemeMode("blue")).toBe(false);
    expect(isThemeMode(null)).toBe(false);
  });

  it("resolves the system preference", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
  });

  it("falls back to system when storage is empty or corrupted", () => {
    expect(readStoredTheme()).toBe("system");
    window.localStorage.setItem(THEME_STORAGE_KEY, "banana");
    expect(readStoredTheme()).toBe("system");
  });

  it("persists and reads the preference", () => {
    persistTheme("dark");
    expect(readStoredTheme()).toBe("dark");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });

  it("never throws when storage is unavailable", () => {
    vi.spyOn(window.localStorage, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(window.localStorage, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });

    expect(readStoredTheme()).toBe("system");
    expect(() => persistTheme("dark")).not.toThrow();
  });

  it("reports the system preference safely when matchMedia is missing", () => {
    delete (window as { matchMedia?: unknown }).matchMedia;
    expect(systemPrefersDark()).toBe(false);
  });

  it("applies the theme to the document", () => {
    applyThemeToDocument("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.documentElement.style.colorScheme).toBe("dark");
  });
});

describe("ThemeProvider and ThemeToggle", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete (window as { matchMedia?: unknown }).matchMedia;
  });

  it("applies the initial mode and renders an accessible radio group", () => {
    render(
      <ThemeProvider initialMode="dark">
        <ThemeToggle label="Theme" labels={{ light: "Light", dark: "Dark", system: "System" }} />
      </ThemeProvider>,
    );

    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(screen.getByRole("group", { name: "Theme" })).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Dark" }).hasAttribute("checked")).toBe(true);
  });

  it("switches theme, persists the choice and updates the document", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider initialMode="light">
        <ThemeToggle label="Theme" labels={{ light: "Light", dark: "Dark", system: "System" }} />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole("radio", { name: "Dark" }));

    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });

  it("follows the system preference when in system mode", () => {
    stubMatchMedia(true);
    render(
      <ThemeProvider initialMode="system">
        <ThemeToggle label="Theme" labels={{ light: "Light", dark: "Dark", system: "System" }} />
      </ThemeProvider>,
    );

    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("renders exactly the labels it is given (no baked-in English defaults)", () => {
    render(
      <ThemeProvider initialMode="light">
        <ThemeToggle label="Tema" labels={{ light: "Açık", dark: "Koyu", system: "Sistem" }} />
      </ThemeProvider>,
    );

    expect(screen.getByRole("group", { name: "Tema" })).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Koyu" })).toBeTruthy();
    expect(screen.queryByRole("radio", { name: "Dark" })).toBeNull();
  });
});
