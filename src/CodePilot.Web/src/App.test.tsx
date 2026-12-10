import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { ThemeProvider } from "./theme";

function renderApp() {
  return render(
    <ThemeProvider initialMode="light">
      <App />
    </ThemeProvider>,
  );
}

describe("App", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    window.localStorage.clear();
  });

  it("renders the brand name and slogan", () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>(() => {})));
    renderApp();

    expect(screen.getByRole("heading", { level: 1, name: /CodePilot Academy/i })).toBeTruthy();
    expect(screen.getByText("Learn. Build. Master.")).toBeTruthy();
  });

  it("shows the API status when the health check succeeds", async () => {
    const payload = {
      status: "healthy",
      service: "CodePilot.Api",
      modules: ["CodePilot.AI"],
      utc: "2026-01-01T00:00:00Z",
    };
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify(payload), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }),
      ),
    );

    renderApp();

    expect(await screen.findByText(/API: healthy/i)).toBeTruthy();
  });

  it("exposes an accessible theme control", () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>(() => {})));
    renderApp();

    expect(screen.getByRole("group", { name: "Theme" })).toBeTruthy();
    expect(screen.getAllByRole("radio")).toHaveLength(3);
  });
});
