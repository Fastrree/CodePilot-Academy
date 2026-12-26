import { describe, expect, it } from "vitest";
import { darkTokens, globalTokens, lightTokens } from "./tokens";

/** WCAG 2.x relative luminance. */
function luminance(hex: string): number {
  const value = hex.replace("#", "");
  const full = value.length === 3 ? value.split("").map((char) => char + char).join("") : value;
  const channels = [0, 2, 4].map((offset) => parseInt(full.slice(offset, offset + 2), 16) / 255);
  const [r, g, b] = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two opaque hex colors. */
function contrast(foreground: string, background: string): number {
  const a = luminance(foreground);
  const b = luminance(background);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Assert a set of token pairs meets a minimum contrast ratio. */
function assertPairs(tokens: Record<string, string>, label: string, minimum: number) {
  const pairs: Array<[string, string]> = [
    ["color-text", "color-bg"],
    ["color-text", "color-surface"],
    ["color-text-secondary", "color-surface"],
    ["color-text-muted", "color-surface"],
    ["color-primary", "color-surface"],
    ["color-primary-contrast", "color-primary"],
    ["color-text-inverse", "color-primary"],
    ["color-text-inverse", "color-danger"],
    ["color-danger", "color-surface"],
    ["color-danger", "color-danger-bg"],
    ["color-success", "color-success-bg"],
    ["color-warning", "color-warning-bg"],
    ["color-info", "color-info-bg"],
  ];

  for (const [foreground, background] of pairs) {
    const ratio = contrast(tokens[foreground], tokens[background]);
    expect(ratio, `${label}: ${foreground} on ${background} = ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(minimum);
  }
}

describe("design token contrast (WCAG 2.2 AA)", () => {
  it("light theme text pairs reach 4.5:1", () => {
    assertPairs(lightTokens, "light", 4.5);
  });

  it("dark theme text pairs reach 4.5:1", () => {
    assertPairs(darkTokens, "dark", 4.5);
  });

  it("focus indicator reaches 3:1 against the page background", () => {
    expect(contrast(lightTokens["color-focus"], lightTokens["color-bg"])).toBeGreaterThanOrEqual(3);
    expect(contrast(darkTokens["color-focus"], darkTokens["color-bg"])).toBeGreaterThanOrEqual(3);
  });

  it("defines the same semantic keys in both themes", () => {
    expect(Object.keys(lightTokens).sort()).toEqual(Object.keys(darkTokens).sort());
  });
});

/**
 * M39-4F-001 (Alternative B): the identifying visual boundary of a form control
 * is its weighted 2px bottom border (`color-control-border`). WCAG 2.2 AA 1.4.11
 * requires that boundary to reach 3:1 against the colours adjacent to it — the
 * control's own surface and the surfaces a control can be placed on (page
 * background, elevated cards/dialogs). Values come from the token source, so the
 * test can never drift from the shipped colours.
 */
function assertControlBorderContrast(tokens: Record<string, string>, label: string) {
  const adjacentSurfaces = ["color-surface", "color-bg", "color-surface-elevated"];
  for (const background of adjacentSurfaces) {
    const ratio = contrast(tokens["color-control-border"], tokens[background]);
    expect(ratio, `${label}: color-control-border on ${background} = ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(3);
  }
}

/**
 * Ocean, night, sky and cloud panels keep their own fixed palette in both
 * themes (ADR-0016). They are verified once here against every surface they can
 * appear on, independent of the active theme.
 */
describe("ocean, night, sky and cloud panels (constant tokens, WCAG 2.2 AA)", () => {
  it("ocean text and code tokens reach 4.5:1 on ocean surfaces", () => {
    const surfaces = ["color-ocean-bg", "color-ocean-bg-deep"];
    const foregrounds = [
      "color-ocean-text",
      "color-ocean-text-secondary",
      "color-ocean-text-muted",
      "color-ocean-code-keyword",
      "color-ocean-code-string",
      "color-ocean-code-number",
      "color-ocean-code-fn",
    ];
    for (const surface of surfaces) {
      for (const foreground of foregrounds) {
        const ratio = contrast(globalTokens[foreground], globalTokens[surface]);
        expect(ratio, `${foreground} on ${surface} = ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("ocean accent pills carry ink text at 4.5:1", () => {
    const ratio = contrast(globalTokens["color-ocean-accent-ink"], globalTokens["color-ocean-accent"]);
    expect(ratio, `color-ocean-accent-ink on color-ocean-accent = ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5);
  });

  it("night windows carry text and code tokens at 4.5:1", () => {
    const surfaces = ["color-night-bg", "color-night-bg-deep", "color-night-surface"];
    const foregrounds = [
      "color-night-text",
      "color-night-text-secondary",
      "color-night-text-muted",
      "color-night-accent",
      "color-night-accent-blue",
      "color-night-code-keyword",
      "color-night-code-string",
      "color-night-code-number",
      "color-night-code-fn",
    ];
    for (const surface of surfaces) {
      for (const foreground of foregrounds) {
        const ratio = contrast(globalTokens[foreground], globalTokens[surface]);
        expect(ratio, `${foreground} on ${surface} = ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("night accent pills carry ink text at 4.5:1", () => {
    const ratio = contrast(globalTokens["color-night-accent-ink"], globalTokens["color-night-accent"]);
    expect(ratio, `color-night-accent-ink on color-night-accent = ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5);
  });

  it("sky sheets carry navy text at 4.5:1 on every sky ground", () => {
    for (const ground of ["color-sky-bg", "color-sky-bg-soft", "color-sky-bg-deep"]) {
      for (const foreground of [
        "color-sky-text",
        "color-sky-text-secondary",
        "color-sky-text-muted",
      ]) {
        const ratio = contrast(globalTokens[foreground], globalTokens[ground]);
        expect(ratio, `${foreground} on ${ground} = ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5);
      }
    }
    expect(
      contrast(globalTokens["color-sky-accent-ink"], globalTokens["color-sky-accent"]),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it("cloud sheets keep ink text readable on both cloud grounds", () => {
    for (const ground of ["color-cloud-bg", "color-cloud-bg-deep"]) {
      for (const foreground of [
        "color-cloud-text",
        "color-cloud-text-secondary",
        "color-cloud-text-muted",
      ]) {
        const ratio = contrast(globalTokens[foreground], globalTokens[ground]);
        expect(ratio, `${foreground} on ${ground} = ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5);
      }
    }
    expect(
      contrast(globalTokens["color-cloud-accent-ink"], globalTokens["color-cloud-accent"]),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it("brand navy reads on the brand sky and brand blue", () => {
    expect(contrast(globalTokens["color-brand-navy"], globalTokens["color-brand-sky"])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(globalTokens["color-brand-navy"], globalTokens["color-brand-blue"])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(globalTokens["color-cloud-text"], globalTokens["color-brand-sky"])).toBeGreaterThanOrEqual(4.5);
  });

  it("selection pairs stay readable in both themes", () => {
    expect(contrast(lightTokens["color-selection-text"], lightTokens["color-selection-bg"])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(darkTokens["color-selection-text"], darkTokens["color-selection-bg"])).toBeGreaterThanOrEqual(4.5);
  });
});

describe("form control border contrast (WCAG 2.2 AA 1.4.11 — non-text)", () => {
  it("light theme control border reaches 3:1 against adjacent surfaces", () => {
    assertControlBorderContrast(lightTokens, "light");
  });

  it("dark theme control border reaches 3:1 against adjacent surfaces (incl. elevated)", () => {
    assertControlBorderContrast(darkTokens, "dark");
  });
});
