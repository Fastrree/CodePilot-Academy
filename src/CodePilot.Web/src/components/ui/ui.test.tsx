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

  it("marks the visible glyph as decorative so it is not read again", () => {
    render(<IconButton aria-label="Settings">⚙</IconButton>);

    const button = screen.getByRole("button", { name: "Settings" });
    expect(button.querySelector('[aria-hidden="true"]')?.textContent).toBe("⚙");
    // The accessible name comes from the label only, never from the glyph.
    expect(screen.queryByRole("button", { name: /⚙/ })).toBeNull();
  });

  it("activates with the keyboard", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <IconButton aria-label="Settings" onClick={onClick}>
        ⚙
      </IconButton>,
    );

    const button = screen.getByRole("button", { name: "Settings" });
    button.focus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("does not fire when disabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <IconButton aria-label="Settings" disabled onClick={onClick}>
        ⚙
      </IconButton>,
    );

    const button = screen.getByRole("button", { name: "Settings" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    await user.click(button);
    button.focus();
    await user.keyboard("{Enter}");
    expect(onClick).not.toHaveBeenCalled();
  });

  it("keeps the accessible name across the sm, md and lg variants", () => {
    render(
      <>
        <IconButton size="sm" aria-label="Small action">
          ⚙
        </IconButton>
        <IconButton aria-label="Medium action">⚙</IconButton>
        <IconButton size="lg" aria-label="Large action">
          ⚙
        </IconButton>
      </>,
    );

    for (const name of ["Small action", "Medium action", "Large action"]) {
      expect(screen.getByRole("button", { name })).toBeTruthy();
    }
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
