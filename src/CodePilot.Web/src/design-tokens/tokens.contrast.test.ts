import { describe, expect, it } from "vitest";
import { darkTokens, lightTokens } from "./tokens";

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
