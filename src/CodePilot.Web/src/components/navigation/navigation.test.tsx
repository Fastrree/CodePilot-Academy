import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Breadcrumb } from "./Breadcrumb";
import { Pagination } from "./Pagination";
import { Tabs } from "./Tabs";

describe("Tabs", () => {
  const items = [
    { id: "overview", label: "Overview", content: <p>Overview panel</p> },
    { id: "exercises", label: "Exercises", content: <p>Exercises panel</p> },
    { id: "locked", label: "Locked", content: <p>Locked panel</p>, disabled: true },
  ];

  it("renders correct tab and panel semantics", () => {
    render(<Tabs label="Lesson sections" items={items} />);

    expect(screen.getByRole("tablist", { name: "Lesson sections" })).toBeTruthy();
    expect(screen.getAllByRole("tab")).toHaveLength(3);
    expect(screen.getByRole("tab", { name: "Overview" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel").textContent).toBe("Overview panel");
    expect(screen.getByRole("tab", { name: "Locked" }).hasAttribute("disabled")).toBe(true);
  });

  it("moves selection with the arrow keys, skipping disabled tabs", () => {
    render(<Tabs label="Lesson sections" items={items} />);

    const overview = screen.getByRole("tab", { name: "Overview" });
    fireEvent.keyDown(overview, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Exercises" }).getAttribute("aria-selected")).toBe("true");

    // Right again wraps past the disabled tab back to Overview.
    fireEvent.keyDown(screen.getByRole("tab", { name: "Exercises" }), { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Overview" }).getAttribute("aria-selected")).toBe("true");

    fireEvent.keyDown(screen.getByRole("tab", { name: "Overview" }), { key: "End" });
    expect(screen.getByRole("tab", { name: "Exercises" }).getAttribute("aria-selected")).toBe("true");
  });

  it("selects a tab on click", async () => {
    const user = userEvent.setup();
    render(<Tabs label="Lesson sections" items={items} />);

    await user.click(screen.getByRole("tab", { name: "Exercises" }));

    expect(screen.getByRole("tabpanel").textContent).toBe("Exercises panel");
  });
});

describe("Breadcrumb", () => {
  it("marks the current page and links earlier items", () => {
    render(<Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Modules", href: "/modules" }, { label: "Lesson 1" }]} />);

    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/");
    expect(screen.getByText("Lesson 1").getAttribute("aria-current")).toBe("page");
    expect(screen.queryByRole("link", { name: "Lesson 1" })).toBeNull();
  });
});

describe("Pagination", () => {
  it("marks the current page and disables previous on the first page", () => {
    render(<Pagination page={1} pageCount={5} onPageChange={() => undefined} />);

    expect(screen.getByRole("button", { name: "Page 1" }).getAttribute("aria-current")).toBe("page");
    expect((screen.getByRole("button", { name: "Previous page" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Next page" }) as HTMLButtonElement).disabled).toBe(false);
  });

  it("disables next on the last page and notifies page changes", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination page={5} pageCount={5} onPageChange={onPageChange} />);

    expect((screen.getByRole("button", { name: "Next page" }) as HTMLButtonElement).disabled).toBe(true);

    await user.click(screen.getByRole("button", { name: "Previous page" }));
    expect(onPageChange).toHaveBeenCalledWith(4);
  });

  it("shows ellipses for long page ranges", () => {
    const { container } = render(<Pagination page={6} pageCount={20} onPageChange={() => undefined} />);

    expect(container.textContent).toContain("…");
    expect(screen.getByRole("button", { name: "Page 1" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Page 20" })).toBeTruthy();
  });
});
