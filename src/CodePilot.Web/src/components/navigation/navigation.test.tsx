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

  it("wires the selected tab to its panel with aria-controls and aria-labelledby", () => {
    render(<Tabs label="Lesson sections" items={items} />);

    const panel = screen.getByRole("tabpanel");
    const selected = screen.getByRole("tab", { name: "Overview" });
    expect(selected.getAttribute("aria-controls")).toBe(panel.id);
    expect(panel.getAttribute("aria-labelledby")).toBe(selected.id);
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
    render(
      <Breadcrumb
        label="Breadcrumb"
        items={[{ label: "Home", href: "/" }, { label: "Modules", href: "/modules" }, { label: "Lesson 1" }]}
      />,
    );

    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/");
    expect(screen.getByText("Lesson 1").getAttribute("aria-current")).toBe("page");
    expect(screen.queryByRole("link", { name: "Lesson 1" })).toBeNull();
  });

  it("uses the navigation label it is given", () => {
    render(<Breadcrumb label="Sayfa yolu" items={[{ label: "Ana sayfa", href: "/" }, { label: "Ders" }]} />);

    expect(screen.getByRole("navigation", { name: "Sayfa yolu" })).toBeTruthy();
    expect(screen.queryByRole("navigation", { name: "Breadcrumb" })).toBeNull();
  });
});

describe("Pagination", () => {
  const labels = {
    label: "Pagination",
    previous: "Previous page",
    next: "Next page",
    page: (page: number) => `Page ${page}`,
  };

  it("marks the current page and disables previous on the first page", () => {
    render(<Pagination page={1} pageCount={5} onPageChange={() => undefined} labels={labels} />);

    expect(screen.getByRole("button", { name: "Page 1" }).getAttribute("aria-current")).toBe("page");
    expect((screen.getByRole("button", { name: "Previous page" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Next page" }) as HTMLButtonElement).disabled).toBe(false);
  });

  it("disables next on the last page and notifies page changes", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination page={5} pageCount={5} onPageChange={onPageChange} labels={labels} />);

    expect((screen.getByRole("button", { name: "Next page" }) as HTMLButtonElement).disabled).toBe(true);

    await user.click(screen.getByRole("button", { name: "Previous page" }));
    expect(onPageChange).toHaveBeenCalledWith(4);
  });

  it("shows ellipses for long page ranges", () => {
    const { container } = render(
      <Pagination page={6} pageCount={20} onPageChange={() => undefined} labels={labels} />,
    );

    expect(container.textContent).toContain("…");
    expect(screen.getByRole("button", { name: "Page 1" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Page 20" })).toBeTruthy();
  });

  it("uses the labels and page formatter it is given", () => {
    render(
      <Pagination
        page={2}
        pageCount={4}
        onPageChange={() => undefined}
        labels={{
          label: "Sayfalama",
          previous: "Önceki sayfa",
          next: "Sonraki sayfa",
          page: (page: number) => `Sayfa ${page}`,
        }}
      />,
    );

    expect(screen.getByRole("navigation", { name: "Sayfalama" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Sayfa 2" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Önceki sayfa" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Previous page" })).toBeNull();
  });

  it("marks the previous/next glyphs as decorative so they are not re-read", () => {
    render(<Pagination page={2} pageCount={5} onPageChange={() => undefined} labels={labels} />);

    const previous = screen.getByRole("button", { name: "Previous page" });
    const next = screen.getByRole("button", { name: "Next page" });
    expect(previous.querySelector('[aria-hidden="true"]')?.textContent).toBe("‹");
    expect(next.querySelector('[aria-hidden="true"]')?.textContent).toBe("›");
    // The glyphs never leak into the accessible name.
    expect(screen.queryByRole("button", { name: /[‹›]/ })).toBeNull();
  });

  it("supports keyboard activation of the controls", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination page={2} pageCount={5} onPageChange={onPageChange} labels={labels} />);

    const next = screen.getByRole("button", { name: "Next page" });
    next.focus();
    await user.keyboard("{Enter}");
    expect(onPageChange).toHaveBeenCalledWith(3);
  });
});
