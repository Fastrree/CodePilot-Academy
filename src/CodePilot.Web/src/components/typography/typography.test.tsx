import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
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
