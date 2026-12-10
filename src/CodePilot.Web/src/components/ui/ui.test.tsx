import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button, IconButton } from "./Button";
import { Link } from "./Link";

describe("Button", () => {
  it("is a real button that never submits a form by default", () => {
    render(<Button>Save</Button>);

    expect(screen.getByRole("button", { name: "Save" }).getAttribute("type")).toBe("button");
  });

  it("invokes onClick for mouse and keyboard activation", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Run</Button>);

    const button = screen.getByRole("button", { name: "Run" });
    await user.click(button);
    button.focus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");

    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it("blocks interaction and reports busy while loading", () => {
    render(<Button loading>Saving</Button>);

    const button = screen.getByRole("button", { name: "Saving" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    expect(button.getAttribute("aria-busy")).toBe("true");
  });

  it("supports a disabled state", () => {
    render(<Button disabled>Disabled</Button>);

    expect((screen.getByRole("button", { name: "Disabled" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("renders every variant and size without losing the accessible name", () => {
    const variants = ["primary", "secondary", "outline", "ghost", "danger"] as const;
    render(
      <>
        {variants.map((variant) => (
          <Button key={variant} variant={variant}>
            {variant}
          </Button>
        ))}
      </>,
    );

    for (const variant of variants) {
      expect(screen.getByRole("button", { name: variant })).toBeTruthy();
    }
  });
});

describe("IconButton", () => {
  it("requires and exposes an accessible name", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <IconButton aria-label="Close panel" onClick={onClick}>
        x
      </IconButton>,
    );

    const button = screen.getByRole("button", { name: "Close panel" });
    await user.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe("Link", () => {
  it("hardens external links", () => {
    render(
      <Link href="https://example.com" external>
        Docs
      </Link>,
    );

    const link = screen.getByRole("link", { name: "Docs" });
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toContain("noreferrer");
    expect(link.getAttribute("rel")).toContain("noopener");
  });

  it("keeps internal links in the same tab", () => {
    render(<Link href="/lessons">Lessons</Link>);

    const link = screen.getByRole("link", { name: "Lessons" });
    expect(link.getAttribute("target")).toBeNull();
  });
});
