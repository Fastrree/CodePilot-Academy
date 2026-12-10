import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Dialog } from "./Dialog";
import { DropdownMenu } from "./DropdownMenu";
import { Tooltip } from "./Tooltip";

function DialogHarness({ closeOnOverlayClick = true, onClose = vi.fn() }: { closeOnOverlayClick?: boolean; onClose?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Open dialog</button>
      <Dialog
        open={open}
        closeOnOverlayClick={closeOnOverlayClick}
        onClose={() => {
          setOpen(false);
          onClose();
        }}
        title="Confirm deletion"
        description="This cannot be undone."
        closeLabel="Close"
        footer={<button>Confirm</button>}
      >
        <button>Inside action</button>
      </Dialog>
    </>
  );
}

describe("Dialog", () => {
  it("is not rendered while closed", () => {
    render(<DialogHarness />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("uses the close label it is given", () => {
    render(
      <Dialog open onClose={() => undefined} title="Başlık" closeLabel="Kapat">
        Body
      </Dialog>,
    );

    expect(screen.getByRole("button", { name: "Kapat" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
  });

  it("exposes modal semantics and moves focus into the dialog", async () => {
    const user = userEvent.setup();
    render(<DialogHarness />);

    await user.click(screen.getByRole("button", { name: "Open dialog" }));

    const dialog = screen.getByRole("dialog");
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(dialog.getAttribute("aria-labelledby")).toBe(screen.getByText("Confirm deletion").id);
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it("closes on Escape and restores focus to the trigger", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<DialogHarness onClose={onClose} />);

    const trigger = screen.getByRole("button", { name: "Open dialog" });
    await user.click(trigger);
    fireEvent.keyDown(document, { key: "Escape" });

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onClose).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(trigger);
  });

  it("traps Tab and Shift+Tab inside the dialog", async () => {
    const user = userEvent.setup();
    render(<DialogHarness />);
    await user.click(screen.getByRole("button", { name: "Open dialog" }));

    const close = screen.getByRole("button", { name: "Close" });
    const last = screen.getByRole("button", { name: "Confirm" });

    last.focus();
    fireEvent.keyDown(last, { key: "Tab" });
    expect(document.activeElement).toBe(close);

    close.focus();
    fireEvent.keyDown(close, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(last);
  });

  it("closes when the backdrop is clicked", async () => {
    const user = userEvent.setup();
    render(<DialogHarness />);
    await user.click(screen.getByRole("button", { name: "Open dialog" }));

    const overlay = screen.getByRole("dialog").parentElement as HTMLElement;
    fireEvent.mouseDown(overlay);

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("can keep the dialog open on backdrop clicks", async () => {
    const user = userEvent.setup();
    render(<DialogHarness closeOnOverlayClick={false} />);
    await user.click(screen.getByRole("button", { name: "Open dialog" }));

    fireEvent.mouseDown(screen.getByRole("dialog").parentElement as HTMLElement);

    expect(screen.getByRole("dialog")).toBeTruthy();
  });
});

describe("Tooltip", () => {
  it("shows on hover and wires aria-describedby on the trigger", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Helpful hint">
        <button>Trigger</button>
      </Tooltip>,
    );

    const trigger = screen.getByRole("button", { name: "Trigger" });
    expect(screen.queryByRole("tooltip")).toBeNull();

    await user.hover(trigger);

    const tooltip = screen.getByRole("tooltip");
    expect(tooltip.textContent).toBe("Helpful hint");
    expect(trigger.getAttribute("aria-describedby")).toBe(tooltip.id);
  });

  it("shows on keyboard focus and hides on Escape", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Keyboard hint">
        <button>Focus me</button>
      </Tooltip>,
    );

    const trigger = screen.getByRole("button", { name: "Focus me" });
    await user.tab();
    expect(document.activeElement).toBe(trigger);
    expect(screen.getByRole("tooltip")).toBeTruthy();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});

describe("DropdownMenu", () => {
  it("opens and closes with correct menu semantics", async () => {
    const user = userEvent.setup();
    render(<DropdownMenu label="Actions" items={[{ label: "Edit" }, { label: "Delete", destructive: true }]} />);

    const trigger = screen.getByRole("button", { name: "Actions" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    await user.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("menu")).toBeTruthy();
    expect(screen.getAllByRole("menuitem")).toHaveLength(2);

    await user.click(trigger);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("moves focus with the arrow keys and returns it to the trigger on Escape", async () => {
    const user = userEvent.setup();
    render(<DropdownMenu label="Actions" items={[{ label: "Edit" }, { label: "Duplicate" }]} />);

    const trigger = screen.getByRole("button", { name: "Actions" });
    await user.click(trigger);
    fireEvent.keyDown(screen.getByRole("menu"), { key: "ArrowDown" });
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Edit" }));

    fireEvent.keyDown(screen.getByRole("menu"), { key: "ArrowDown" });
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Duplicate" }));

    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("selects an item and closes", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<DropdownMenu label="Actions" items={[{ label: "Edit", onSelect }]} />);

    await user.click(screen.getByRole("button", { name: "Actions" }));
    await user.click(screen.getByRole("menuitem", { name: "Edit" }));

    expect(onSelect).toHaveBeenCalledOnce();
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("closes when clicking outside", async () => {
    const user = userEvent.setup();
    render(
      <>
        <DropdownMenu label="Actions" items={[{ label: "Edit" }]} />
        <button>Outside</button>
      </>,
    );

    await user.click(screen.getByRole("button", { name: "Actions" }));
    await user.click(screen.getByRole("button", { name: "Outside" }));

    expect(screen.queryByRole("menu")).toBeNull();
  });
});
