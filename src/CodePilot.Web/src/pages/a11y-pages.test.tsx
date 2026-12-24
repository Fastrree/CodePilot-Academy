import { render, screen } from "@testing-library/react";
import { afterEach, describe, it, vi } from "vitest";
import { App } from "../App";
import { AppTestProviders } from "../test/app-i18n";
import { expectNoA11yViolations } from "../test/axe";
import { createApiMock, jsonResponse, problemResponse } from "../test/fetch-mock";
import { curriculumFixture, learnerUser, lessonFixture } from "../test/fixtures";

function renderAt(path: string) {
  window.history.replaceState({}, "", path);
  return render(
    <AppTestProviders>
      <App />
    </AppTestProviders>,
  );
}

function mockAnonymous() {
  vi.stubGlobal(
    "fetch",
    createApiMock((request) => {
      if (request.method === "GET" && request.path === "/api/v1/auth/me") {
        return problemResponse(401, "Not authenticated.");
      }
      return undefined;
    }),
  );
}

function mockLearner() {
  vi.stubGlobal(
    "fetch",
    createApiMock((request) => {
      if (request.method === "GET" && request.path === "/api/v1/auth/me") {
        return jsonResponse(learnerUser);
      }
      if (request.method === "GET" && request.path === "/api/v1/learning/curriculum") {
        return jsonResponse(curriculumFixture);
      }
      if (request.method === "GET" && request.path === "/api/v1/learning/lessons/variables-and-data-types") {
        return jsonResponse(lessonFixture);
      }
      if (request.method === "POST" && request.path.endsWith("/variables-and-data-types/view")) {
        return jsonResponse({ completed: false, completedAtUtc: null, lastViewedAtUtc: "2026-12-25T00:00:00Z" });
      }
      return undefined;
    }),
  );
}

describe("page accessibility (automated axe checks)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    window.localStorage.clear();
    window.history.replaceState({}, "", "/");
  });

  it("landing page has no automated axe violations", async () => {
    mockAnonymous();
    renderAt("/");
    await screen.findByRole("heading", { level: 1 });
    await expectNoA11yViolations(document.body);
  });

  it("sign-in page has no automated axe violations", async () => {
    mockAnonymous();
    renderAt("/login");
    await screen.findByRole("heading", { level: 1, name: "Welcome back" });
    await expectNoA11yViolations(document.body);
  });

  it("dashboard has no automated axe violations", async () => {
    mockLearner();
    renderAt("/app");
    await screen.findByText("0 of 2 lessons completed");
    await expectNoA11yViolations(document.body);
  });

  it("curriculum page has no automated axe violations", async () => {
    mockLearner();
    renderAt("/app/learn");
    await screen.findByRole("heading", { level: 1, name: "C# Foundations" });
    await expectNoA11yViolations(document.body);
  });

  it("lesson page has no automated axe violations", async () => {
    mockLearner();
    renderAt("/app/learn/variables-and-data-types");
    await screen.findByRole("heading", { level: 1, name: "Variables and Data Types" });
    await expectNoA11yViolations(document.body);
  });

  it("profile page has no automated axe violations", async () => {
    mockLearner();
    renderAt("/app/profile");
    await screen.findByText("0 of 2 lessons completed (0%)");
    await expectNoA11yViolations(document.body);
  });
});
