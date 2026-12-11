import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import type { LocaleCode } from "./i18n";
import { AppTestProviders } from "./test/app-i18n";

/** A fetch that never settles, so the shell stays in its loading state. */
const pendingFetch = () => vi.fn(() => new Promise<Response>(() => {}));

function renderApp(locale: LocaleCode = "en") {
  return render(
    <AppTestProviders locale={locale}>
      <App />
    </AppTestProviders>,
  );
}

describe("App", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    window.localStorage.clear();
  });

  it("renders the product name and the translated slogan in English", () => {
    vi.stubGlobal("fetch", pendingFetch());
    renderApp("en");

    expect(screen.getByRole("heading", { level: 1, name: /CodePilot Academy/i })).toBeTruthy();
    expect(screen.getByText("Learn. Build. Master.")).toBeTruthy();
    expect(screen.getByText("An AI-powered C# and .NET learning academy.")).toBeTruthy();
    expect(screen.getByText("Checking API…")).toBeTruthy();
  });

  it("renders the shell in Turkish while the product name stays untranslated", () => {
    vi.stubGlobal("fetch", pendingFetch());
    renderApp("tr");

    // The product name is a proper noun: identical in both locales.
    expect(screen.getByRole("heading", { level: 1, name: /CodePilot Academy/i })).toBeTruthy();
    expect(screen.getByText("Öğren. Geliştir. Ustalaş.")).toBeTruthy();
    expect(screen.getByText("Yapay zekâ destekli C# ve .NET öğrenme akademisi.")).toBeTruthy();
    expect(screen.getByText("API kontrol ediliyor…")).toBeTruthy();
    expect(screen.getByRole("group", { name: "Tema" })).toBeTruthy();
    expect(screen.getByRole("combobox", { name: "Dil" })).toBeTruthy();

    expect(screen.queryByText("Learn. Build. Master.")).toBeNull();
    expect(screen.queryByText("Checking API…")).toBeNull();
  });

  it("shows the translated API status when the health check succeeds", async () => {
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

    renderApp("en");

    expect(await screen.findByText(/API: healthy/i)).toBeTruthy();
  });

  it("shows the translated API status in Turkish when the health check succeeds", async () => {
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

    renderApp("tr");

    expect(await screen.findByText(/API: healthy/i)).toBeTruthy();
  });

  it("shows the translated API failure state", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("offline"))));

    renderApp("en");

    expect(await screen.findByText("API unreachable")).toBeTruthy();
  });

  it("keeps the internal phase note out of the user-facing shell", () => {
    vi.stubGlobal("fetch", pendingFetch());
    renderApp("en");

    expect(screen.queryByText(/project skeleton/i)).toBeNull();
    expect(screen.queryByText(/multilingual foundation/i)).toBeNull();
    expect(screen.queryByText(/Faz 1/)).toBeNull();
  });

  it("exposes an accessible theme control and a language control", () => {
    vi.stubGlobal("fetch", pendingFetch());
    renderApp("en");

    expect(screen.getByRole("group", { name: "Theme" })).toBeTruthy();
    expect(screen.getAllByRole("radio")).toHaveLength(3);
    expect(screen.getByRole("combobox", { name: "Language" })).toBeTruthy();
  });
});
