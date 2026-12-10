import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Alert } from "./Alert";
import { Badge } from "./Badge";
import { EmptyState } from "./EmptyState";
import { Progress, Skeleton, Spinner } from "./Indicators";

describe("Alert", () => {
  it("uses a polite status role for information and an assertive alert role for danger", () => {
    render(
      <>
        <Alert variant="info">Info message</Alert>
        <Alert variant="danger">Danger message</Alert>
      </>,
    );

    expect(screen.getByRole("status").textContent).toContain("Info message");
    expect(screen.getByRole("alert").textContent).toContain("Danger message");
  });

  it("renders a dismiss control that calls the handler", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    render(
      <Alert variant="success" onDismiss={onDismiss} dismissLabel="Dismiss alert">
        Saved
      </Alert>,
    );

    await user.click(screen.getByRole("button", { name: "Dismiss alert" }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it("renders no dismiss control when the alert is not dismissible", () => {
    render(<Alert variant="info">Info message</Alert>);

    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("button", { name: "Dismiss" })).toBeNull();
  });
});

describe("Badge", () => {
  it("renders its content", () => {
    render(<Badge tone="warning">Beta</Badge>);
    expect(screen.getByText("Beta")).toBeTruthy();
  });
});

describe("Spinner", () => {
  it("is announced when given a label", () => {
    render(<Spinner label="Loading lessons" />);

    expect(screen.getByRole("status").textContent).toContain("Loading lessons");
  });

  it("is decorative without a label", () => {
    const { container } = render(<Spinner />);
    expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
  });
});

describe("Skeleton", () => {
  it("is hidden from assistive technology and renders the requested line count", () => {
    const { container } = render(<Skeleton lines={4} />);

    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper.getAttribute("aria-hidden")).toBe("true");
    expect(wrapper.children).toHaveLength(4);
  });
});

describe("Progress", () => {
  it("exposes determinate values", () => {
    render(<Progress value={42} label="Course progress" />);

    const bar = screen.getByRole("progressbar", { name: "Course progress" });
    expect(bar.getAttribute("aria-valuenow")).toBe("42");
    expect(bar.getAttribute("aria-valuemin")).toBe("0");
    expect(bar.getAttribute("aria-valuemax")).toBe("100");
  });

  it("omits the value for indeterminate progress", () => {
    render(<Progress label="Uploading" />);

    expect(screen.getByRole("progressbar", { name: "Uploading" }).getAttribute("aria-valuenow")).toBeNull();
  });
});

describe("EmptyState", () => {
  it("renders a title, description and action", () => {
    render(
      <EmptyState title="No lessons yet" description="Start a lesson to see it here." action={<button>Browse</button>} />,
    );

    expect(screen.getByText("No lessons yet")).toBeTruthy();
    expect(screen.getByText("Start a lesson to see it here.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Browse" })).toBeTruthy();
  });
});
