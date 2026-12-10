import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ThemeProvider } from "../theme";
import { expectNoA11yViolations } from "../test/axe";
import { ShowcaseApp } from "./ShowcaseApp";

function renderShowcase(theme: "light" | "dark" = "light") {
  return render(
    <ThemeProvider initialMode={theme}>
      <ShowcaseApp />
    </ThemeProvider>,
  );
}

describe("ShowcaseApp (development-only)", () => {
  it("renders every documented section", () => {
    renderShowcase();

    for (const title of [
      "Color tokens",
      "Typography",
      "Spacing, radius and elevation",
      "Buttons and links",
      "Forms",
      "Feedback",
      "Overlays",
      "Navigation",
      "Responsive behavior",
    ]) {
      expect(screen.getByRole("heading", { level: 2, name: title })).toBeTruthy();
    }
  });

  it("demonstrates the theme control", () => {
    renderShowcase();
    expect(screen.getByRole("group", { name: "Theme" })).toBeTruthy();
  });

  it("has no axe violations in the light theme", async () => {
    const { container } = renderShowcase("light");
    await expectNoA11yViolations(container);
  });

  it("has no axe violations in the dark theme", async () => {
    const { container } = renderShowcase("dark");
    await expectNoA11yViolations(container);
  });
});
