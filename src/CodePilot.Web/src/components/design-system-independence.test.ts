import { describe, expect, it } from "vitest";

/**
 * Design System independence guard.
 *
 * The design system must stay free of i18n: it renders the texts it is given and
 * never detects, stores or translates anything itself. This test scans the raw
 * sources of `src/components` and `src/theme` (implementation files, tests excluded)
 * so the rule is enforced automatically instead of by review.
 */
const sources = import.meta.glob("../{components,theme}/**/*.{ts,tsx}", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const implementation = Object.entries(sources).filter(([path]) => !/\.test\.tsx?$/.test(path));

function sourceOf(relativeSubpath: string): string {
  const entry = implementation.find(([path]) => path.replace(/^\.\.?\//, "").endsWith(relativeSubpath));
  expect(entry, `source not found: ${relativeSubpath}`).toBeDefined();
  return entry?.[1] ?? "";
}

/** The five components that previously carried baked-in English copy. */
const LOCALIZED_COMPONENTS = [
  "theme/ThemeToggle.tsx",
  "feedback/Alert.tsx",
  "overlays/Dialog.tsx",
  "navigation/Pagination.tsx",
  "navigation/Breadcrumb.tsx",
];

/** Quoted literals that must no longer appear (English defaults or aria copy). */
const FORBIDDEN_LITERALS = [
  '"Dismiss"',
  "'Dismiss'",
  '"Close"',
  "'Close'",
  '"Pagination"',
  "'Pagination'",
  '"Breadcrumb"',
  "'Breadcrumb'",
  '"Theme"',
  "'Theme'",
  '"Light"',
  "'Light'",
  '"Dark"',
  "'Dark'",
  '"System"',
  "'System'",
  '"Previous page"',
  "'Previous page'",
  '"Next page"',
  "'Next page'",
  "Page ${",
];

describe("design system independence", () => {
  it("scans the design-system sources", () => {
    expect(implementation.length).toBeGreaterThan(20);
    for (const subpath of LOCALIZED_COMPONENTS) {
      expect(
        implementation.some(([path]) => path.replace(/^\.\.?\//, "").endsWith(subpath)),
        subpath,
      ).toBe(true);
    }
  });

  it("never imports i18next or react-i18next", () => {
    const offenders = implementation
      .filter(([, code]) => /['"](react-)?i18next['"]/.test(code))
      .map(([path]) => path);

    expect(offenders).toEqual([]);
  });

  it("carries no baked-in English user text in the five localized components", () => {
    const offenders: string[] = [];

    for (const subpath of LOCALIZED_COMPONENTS) {
      const code = sourceOf(subpath);
      for (const literal of FORBIDDEN_LITERALS) {
        if (code.includes(literal)) {
          offenders.push(`${subpath}: ${literal}`);
        }
      }
    }

    expect(offenders).toEqual([]);
  });
});
