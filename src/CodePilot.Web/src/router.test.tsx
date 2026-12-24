import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Link, RouterProvider, matchPath, useLocation, useNavigate } from "./router";

function LocationProbe() {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <div>
      <span data-testid="location">{`${location.pathname}${location.search}`}</span>
      <Link to="/app/learn?filter=all">Open learning path</Link>
      <button type="button" onClick={() => navigate("/app/profile", { replace: true })}>
        Replace with profile
      </button>
    </div>
  );
}

describe("router", () => {
  afterEach(() => {
    window.history.replaceState({}, "", "/");
  });

  it("reads the current location and updates it on link clicks", () => {
    window.history.replaceState({}, "", "/start?mode=learn");
    render(
      <RouterProvider>
        <LocationProbe />
      </RouterProvider>,
    );

    expect(screen.getByTestId("location").textContent).toBe("/start?mode=learn");

    fireEvent.click(screen.getByRole("link", { name: "Open learning path" }));

    expect(screen.getByTestId("location").textContent).toBe("/app/learn?filter=all");
    expect(window.location.pathname).toBe("/app/learn");
    expect(window.location.search).toBe("?filter=all");
  });

  it("supports replace navigation without growing history", () => {
    window.history.replaceState({}, "", "/app");
    render(
      <RouterProvider>
        <LocationProbe />
      </RouterProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Replace with profile" }));

    expect(screen.getByTestId("location").textContent).toBe("/app/profile");
    expect(window.location.pathname).toBe("/app/profile");
  });

  it("updates when the browser reports a popstate navigation", () => {
    window.history.replaceState({}, "", "/app");
    render(
      <RouterProvider>
        <LocationProbe />
      </RouterProvider>,
    );

    act(() => {
      window.history.replaceState({}, "", "/app/learn");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });

    expect(screen.getByTestId("location").textContent).toBe("/app/learn");
  });

  it("matches route parameters and rejects non-matching paths", () => {
    expect(matchPath("/app/learn/:slug", "/app/learn/variables-and-data-types")).toEqual({
      params: { slug: "variables-and-data-types" },
    });
    expect(matchPath("/app/learn/:slug", "/app/learn")).toBeNull();
    expect(matchPath("/app/learn", "/app/profile")).toBeNull();
    expect(matchPath("/", "/")).toEqual({ params: {} });
  });
});
