import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CodeText, Heading, Label, Text } from "./Typography";

describe("typography", () => {
  it("renders the requested semantic heading level", () => {
    render(<Heading level={3}>Chapter title</Heading>);

    expect(screen.getByRole("heading", { level: 3 }).textContent).toBe("Chapter title");
  });

  it("keeps the semantic level when the visual size is overridden", () => {
    render(
      <Heading level={2} size="sm">
        Small heading
      </Heading>,
    );

    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading.textContent).toBe("Small heading");
    expect(heading.className.length).toBeGreaterThan(0);
  });

  it("renders body text with an element override", () => {
    render(
      <Text as="span" tone="muted" size="sm">
        Body text
      </Text>,
    );

    const text = screen.getByText("Body text");
    expect(text.tagName).toBe("SPAN");
  });

  it("associates a label with its control and marks required fields", () => {
    render(
      <>
        <Label htmlFor="email" required>
          Email address
        </Label>
        <input id="email" />
      </>,
    );

    // The required marker is decorative, so the accessible name is just the label text.
    expect(screen.getByRole("textbox", { name: "Email address" })).toBeTruthy();
    const label = screen.getByText("Email address", { exact: false });
    expect(label.tagName).toBe("LABEL");
    expect(label.querySelector("[aria-hidden='true']")?.textContent).toBe("*");
  });

  it("renders inline and block code", () => {
    render(<CodeText>npm test</CodeText>);
    expect(screen.getByText("npm test").tagName).toBe("CODE");

    render(<CodeText block>{"const x = 1;"}</CodeText>);
    expect(screen.getByText("const x = 1;").closest("pre")).toBeTruthy();
  });
});

describe("CodeText keyboard accessibility (M39-4F-002)", () => {
  /**
   * jsdom performs no layout, so scroll/client sizes are 0. Spying on the
   * prototype getters emulates an overflowing block; the component measures it in
   * a layout effect, so the tab stop is present as soon as render settles.
   */
  function withOverflow() {
    const scrollWidth = vi.spyOn(Element.prototype, "scrollWidth", "get").mockReturnValue(600);
    const clientWidth = vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(300);
    return () => {
      scrollWidth.mockRestore();
      clientWidth.mockRestore();
    };
  }

  it("makes an overflowing block keyboard-focusable and gives it a name", () => {
    const restore = withOverflow();
    try {
      render(<CodeText block label="C# class example">{"public class A {}"}</CodeText>);

      const pre = screen.getByText("public class A {}").closest("pre");
      expect(pre?.getAttribute("tabindex")).toBe("0");
      expect(pre?.getAttribute("aria-label")).toBe("C# class example");
    } finally {
      restore();
    }
  });

  it("does not create a tab stop when the block does not overflow", () => {
    render(<CodeText block label="Short example">{"x = 1;"}</CodeText>);

    const pre = screen.getByText("x = 1;").closest("pre");
    expect(pre?.hasAttribute("tabindex")).toBe(false);
  });

  it("never adds a tab stop to inline code", () => {
    render(<CodeText>npm test</CodeText>);

    const code = screen.getByText("npm test");
    expect(code.hasAttribute("tabindex")).toBe(false);
  });

  it("keeps accessible names distinct across multiple block examples", () => {
    const restore = withOverflow();
    try {
      render(
        <>
          <CodeText block label="First example">
            {"a"}
          </CodeText>
          <CodeText block label="Second example">
            {"b"}
          </CodeText>
        </>,
      );

      const names = Array.from(document.querySelectorAll("pre[aria-label]")).map((el) => el.getAttribute("aria-label"));
      expect(names).toEqual(["First example", "Second example"]);
    } finally {
      restore();
    }
  });

  it("does not use the code content as the accessible name", () => {
    render(<CodeText block>{"const secret = 42;"}</CodeText>);

    const pre = screen.getByText("const secret = 42;").closest("pre");
    expect(pre?.hasAttribute("aria-label")).toBe(false);
  });
});
