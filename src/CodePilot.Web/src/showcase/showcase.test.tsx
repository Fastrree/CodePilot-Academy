import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { LocaleCode } from "../i18n";
import { AppTestProviders } from "../test/app-i18n";
import { expectNoA11yViolations } from "../test/axe";
import { ShowcaseApp } from "./ShowcaseApp";

function renderShowcase(theme: "light" | "dark" = "light", locale: LocaleCode = "en") {
  return render(
    <AppTestProviders theme={theme} locale={locale}>
      <ShowcaseApp />
    </AppTestProviders>,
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

  it("provides exactly one main landmark", () => {
    renderShowcase();

    expect(screen.getAllByRole("main")).toHaveLength(1);
  });

  it("demonstrates the theme control", () => {
    renderShowcase();
    expect(screen.getByRole("group", { name: "Theme" })).toBeTruthy();
  });

  it("localizes the design-system chrome in Turkish", () => {
    renderShowcase("light", "tr");

    // ThemeToggle, Breadcrumb, Pagination and the dismissible Alert are rendered by
    // the showcase; their texts must come from the Turkish catalogues.
    expect(screen.getByRole("group", { name: "Tema" })).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Sayfa yolu" })).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Sayfalama" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Sayfa 2" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Kapat" })).toBeTruthy(); // Alert dismiss control
    expect(screen.queryByRole("group", { name: "Theme" })).toBeNull();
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
