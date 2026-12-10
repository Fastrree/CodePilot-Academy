import { expect } from "vitest";

type AxeModule = typeof import("axe-core");

async function loadAxe(): Promise<AxeModule> {
  const loaded = (await import("axe-core")) as unknown as AxeModule & { default?: AxeModule };
  return loaded.default ?? loaded;
}

/**
 * Runs axe-core against `container` and fails on any violation.
 *
 * Two rules are disabled on purpose:
 * - `color-contrast`: jsdom computes no layout/colors. Contrast is verified against
 *   the design tokens in `src/design-tokens/tokens.contrast.test.ts`.
 * - `region`: components are rendered as fragments, not a full page with landmarks.
 *
 * A green axe run is **not** proof of full WCAG conformance; it only means the
 * automated rule set found nothing. Manual checks are listed in the docs.
 */
export async function expectNoA11yViolations(container: Element): Promise<void> {
  const axe = await loadAxe();
  const results = await axe.run(container, {
    rules: {
      "color-contrast": { enabled: false },
      region: { enabled: false },
    },
  });

  const violations = results.violations.map(
    (violation) => `${violation.id} [${violation.impact}]: ${violation.help} (${violation.nodes.length} node(s))`,
  );

  expect(violations).toEqual([]);
}
