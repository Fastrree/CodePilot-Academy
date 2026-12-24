import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import type { LocaleCode } from "./i18n";
import { AppTestProviders } from "./test/app-i18n";
import { anonymousUserHandler, createApiMock, jsonResponse, problemResponse } from "./test/fetch-mock";
import { curriculumFixture, learnerUser } from "./test/fixtures";

function renderAt(path: string, locale: LocaleCode = "en") {
  window.history.replaceState({}, "", path);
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
    window.history.replaceState({}, "", "/");
  });

  it("renders the public landing page in English with a skip link and main landmark", async () => {
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => anonymousUserHandler(request)),
    );
    renderAt("/");

    expect(
      screen.getByRole("heading", { level: 1, name: /Learn C#\. Build real programs\. Master the craft\./i }),
    ).toBeTruthy();
    expect(screen.getByText("Learn. Build. Master.")).toBeTruthy();
    expect(screen.getAllByRole("link", { name: "Start learning" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: "Sign in" }).length).toBeGreaterThan(0);
    expect(screen.getAllByText("CodePilot Academy").length).toBeGreaterThan(0);

    const skipLink = screen.getByRole("link", { name: "Skip to main content" });
    expect(skipLink.getAttribute("href")).toBe("#main-content");
    const main = screen.getByRole("main");
    expect(main.id).toBe("main-content");
    expect(main.getAttribute("tabindex")).toBe("-1");

    expect(screen.queryByText(/multilingual foundation/i)).toBeNull();
    expect(screen.queryByText(/Faz 1/)).toBeNull();
  });

  it("renders the landing page in Turkish while the product name stays untranslated", async () => {
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => anonymousUserHandler(request)),
    );
    renderAt("/", "tr");

    expect(
      screen.getByRole("heading", { level: 1, name: /C# öğren\. Gerçek programlar geliştir\. Ustalaş\./ }),
    ).toBeTruthy();
    expect(screen.getByText("Öğren. Geliştir. Ustalaş.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Ana içeriğe geç" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Tema" })).toBeTruthy();
    expect(screen.getByRole("combobox", { name: "Dil" })).toBeTruthy();
    expect(screen.queryByText("Learn. Build. Master.")).toBeNull();
    expect(screen.getAllByText("CodePilot Academy").length).toBeGreaterThan(0);
  });

  it("shows a continue link for an authenticated user on the landing page", async () => {
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        if (request.method === "GET" && request.path === "/api/v1/auth/me") {
          return jsonResponse(learnerUser);
        }
        return anonymousUserHandler(request);
      }),
    );
    renderAt("/");

    const link = await screen.findByRole("link", { name: "Continue learning" });
    expect(link.getAttribute("href")).toBe("/app");
  });

  it("redirects an anonymous visitor from a protected route to sign in with returnTo", async () => {
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => anonymousUserHandler(request)),
    );
    renderAt("/app/learn");

    expect(await screen.findByRole("heading", { level: 1, name: "Welcome back" })).toBeTruthy();
    await waitFor(() => expect(window.location.pathname).toBe("/login"));
    expect(window.location.search).toContain("returnTo=%2Fapp%2Flearn");
  });

  it("renders the learner dashboard for an authenticated learner", async () => {
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        if (request.method === "GET" && request.path === "/api/v1/auth/me") {
          return jsonResponse(learnerUser);
        }
        if (request.method === "GET" && request.path === "/api/v1/learning/curriculum") {
          return jsonResponse(curriculumFixture);
        }
        return undefined;
      }),
    );
    renderAt("/app");

    expect(await screen.findByRole("heading", { level: 1, name: "Welcome back, Ada" })).toBeTruthy();
    expect(await screen.findByText("0 of 2 lessons completed")).toBeTruthy();
    expect(await screen.findByRole("heading", { level: 2, name: "Continue learning" })).toBeTruthy();
    const startLink = screen.getAllByRole("link", { name: "Start first lesson" })[0];
    expect(startLink.getAttribute("href")).toBe("/app/learn/variables-and-data-types");
    expect(screen.getByRole("link", { name: "Skip to main content" })).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Primary navigation" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Dashboard" }).getAttribute("aria-current")).toBe("page");
  });

  it("shows learner access required for an authenticated user without the learner role", async () => {
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        if (request.method === "GET" && request.path === "/api/v1/auth/me") {
          return jsonResponse({ ...learnerUser, roles: ["content-editor"] });
        }
        return undefined;
      }),
    );
    renderAt("/app");

    expect(await screen.findByRole("heading", { level: 1, name: "Learner access required" })).toBeTruthy();
    expect(screen.getByText(/ada@example\.com/)).toBeTruthy();
  });

  it("shows a retryable error when the session check fails for a non-401 reason", async () => {
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        if (request.method === "GET" && request.path === "/api/v1/auth/me") {
          return problemResponse(503, "Service unavailable");
        }
        return undefined;
      }),
    );
    renderAt("/app");

    expect(await screen.findByText("An unexpected error occurred.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
  });

  it("renders the not-found page for an unknown route", async () => {
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => anonymousUserHandler(request)),
    );
    renderAt("/does-not-exist");

    expect(screen.getByRole("heading", { level: 1, name: "Page not found" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Go to home" }).getAttribute("href")).toBe("/");
  });
});
