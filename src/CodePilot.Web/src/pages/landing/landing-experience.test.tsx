import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppTestProviders } from "../../test/app-i18n";
import { createApiMock, problemResponse } from "../../test/fetch-mock";
import { App } from "../../App";
import { HeroCompass } from "./HeroCompass";
import { ArrowRightIcon, PracticeIcon } from "./icons";

function mockReducedMotion(reduced: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockImplementation((query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)" ? reduced : false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("LandingPage sections", () => {
  it("renders the flight plan preview, facts, features and steps", () => {
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        if (request.method === "GET" && request.path === "/api/v1/auth/me") {
          return problemResponse(401, "Not authenticated.");
        }
        return undefined;
      }),
    );
    window.history.replaceState({}, "", "/");
    render(
      <AppTestProviders>
        <App />
      </AppTestProviders>,
    );

    expect(screen.getByRole("heading", { level: 1, name: /Learn C#\./ })).not.toBeNull();
    expect(screen.getByText("2 modules · 4 lessons")).not.toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "Start with C# Foundations" })).not.toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "Everything you need to start" })).not.toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "Read, type, check — then take off." })).not.toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "Ready for takeoff?" })).not.toBeNull();
    expect(screen.getByText(/do not compile or run C# yet/)).not.toBeNull();
    expect(screen.getAllByRole("link", { name: "Start learning" }).length).toBeGreaterThanOrEqual(2);
  });
});

describe("HeroCompass fallback", () => {
  it("renders the decorative CSS stage without loading WebGL", () => {
    const { container } = render(<HeroCompass />);
    const stage = container.firstElementChild;
    expect(stage?.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector("canvas")).toBeNull();
  });

  it("skips the Three.js canvas when the user prefers reduced motion", async () => {
    mockReducedMotion(true);
    const { container } = render(<HeroCompass />);
    await waitFor(() => {
      expect(container.querySelector("canvas")).toBeNull();
    });
  });

  it("falls back cleanly when a WebGL context cannot be created", async () => {
    mockReducedMotion(false);
    const originalGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue(null) as typeof originalGetContext;
    try {
      const { container } = render(<HeroCompass />);
      await waitFor(() => {
        expect(HTMLCanvasElement.prototype.getContext).toHaveBeenCalled();
      });
      await waitFor(() => {
        expect(container.querySelector("canvas")).toBeNull();
      });
    } finally {
      HTMLCanvasElement.prototype.getContext = originalGetContext;
    }
  });
});

describe("landing icons", () => {
  it("are decorative and inherit currentColor", () => {
    const { container } = render(
      <div>
        <ArrowRightIcon />
        <PracticeIcon />
      </div>,
    );
    const svgs = container.querySelectorAll("svg");
    expect(svgs).toHaveLength(2);
    svgs.forEach((svg) => expect(svg.getAttribute("aria-hidden")).toBe("true"));
  });
});
