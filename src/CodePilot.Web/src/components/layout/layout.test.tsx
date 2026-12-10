import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Container, Divider, Grid, Inline, Stack } from "./Layout";

describe("layout primitives", () => {
  it("renders Container content and honors the element override", () => {
    render(
      <Container size="sm" as="section" aria-label="content">
        hello
      </Container>,
    );

    const element = screen.getByLabelText("content");
    expect(element.tagName).toBe("SECTION");
    expect(element.textContent).toBe("hello");
  });

  it("maps the gap prop to a token-based custom property", () => {
    render(<Stack gap="6" data-testid="stack" />);
    render(<Inline gap="2" data-testid="inline" />);

    expect(screen.getByTestId("stack").style.getPropertyValue("--cp-gap")).toBe("var(--cp-space-6)");
    expect(screen.getByTestId("inline").style.getPropertyValue("--cp-gap")).toBe("var(--cp-space-2)");
  });

  it("builds fixed and auto-fit grids", () => {
    render(<Grid columns={3} data-testid="fixed" />);
    render(<Grid columns="auto" minColumnWidth="12rem" data-testid="auto" />);

    expect(screen.getByTestId("fixed").style.gridTemplateColumns).toContain("repeat(3");
    expect(screen.getByTestId("auto").style.gridTemplateColumns).toContain("auto-fit");
  });

  it("renders an hr divider and a labeled vertical separator", () => {
    render(<Divider data-testid="horizontal" />);
    render(<Divider orientation="vertical" data-testid="vertical" />);

    expect(screen.getByTestId("horizontal").tagName).toBe("HR");
    expect(screen.getByTestId("vertical").getAttribute("aria-orientation")).toBe("vertical");
  });
});
