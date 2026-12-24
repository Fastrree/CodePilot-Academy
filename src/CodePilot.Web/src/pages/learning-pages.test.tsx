import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "../App";
import type { Curriculum } from "../api/learning";
import type { LocaleCode } from "../i18n";
import { AppTestProviders } from "../test/app-i18n";
import { createApiMock, jsonResponse, problemResponse, type MockRequest } from "../test/fetch-mock";
import { curriculumFixture, learnerUser, lessonFixture } from "../test/fixtures";

function renderAt(path: string, locale: LocaleCode = "en") {
  window.history.replaceState({}, "", path);
  return render(
    <AppTestProviders locale={locale}>
      <App />
    </AppTestProviders>,
  );
}

function curriculumWith(
  progress: Partial<Curriculum["progress"]>,
  completedSlugs: string[] = [],
): Curriculum {
  return {
    ...curriculumFixture,
    progress: { ...curriculumFixture.progress, ...progress },
    modules: curriculumFixture.modules.map((module) => ({
      ...module,
      lessons: module.lessons.map((lesson) => ({
        ...lesson,
        completed: completedSlugs.includes(lesson.slug),
      })),
    })),
  };
}

function authAndCurriculum(curriculum: Curriculum = curriculumFixture) {
  return createApiMock((request) => {
    if (request.method === "GET" && request.path === "/api/v1/auth/me") {
      return jsonResponse(learnerUser);
    }
    if (request.method === "GET" && request.path === "/api/v1/learning/curriculum") {
      return jsonResponse(curriculum);
    }
    return undefined;
  });
}

describe("learning pages", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    window.localStorage.clear();
    window.history.replaceState({}, "", "/");
  });

  it("shows the empty-progress dashboard with a start CTA", async () => {
    vi.stubGlobal("fetch", authAndCurriculum());
    renderAt("/app");

    expect(await screen.findByRole("heading", { level: 3, name: "Variables and Data Types" })).toBeTruthy();
    expect(screen.getByText("0 of 2 lessons completed")).toBeTruthy();
    const start = screen.getAllByRole("link", { name: "Start first lesson" })[0];
    expect(start.getAttribute("href")).toBe("/app/learn/variables-and-data-types");
    expect(screen.getByRole("progressbar", { name: "Course completion" }).getAttribute("aria-valuenow")).toBe("0");
  });

  it("continues the next incomplete lesson when progress exists", async () => {
    const curriculum = curriculumWith(
      {
        completedLessons: 1,
        percentComplete: 50,
        lastLessonSlug: "variables-and-data-types",
        continueLessonSlug: "operators-and-expressions",
      },
      ["variables-and-data-types"],
    );
    vi.stubGlobal("fetch", authAndCurriculum(curriculum));
    renderAt("/app");

    expect(await screen.findByText("1 of 2 lessons completed")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 3, name: "Operators and Expressions" })).toBeTruthy();
    const continueLink = screen.getByRole("link", { name: "Continue lesson" });
    expect(continueLink.getAttribute("href")).toBe("/app/learn/operators-and-expressions");
    expect(screen.getByRole("progressbar", { name: "Course completion" }).getAttribute("aria-valuenow")).toBe("50");
    expect(screen.getByText("Completed")).toBeTruthy();
  });

  it("celebrates when every published lesson is complete", async () => {
    const curriculum = curriculumWith(
      {
        completedLessons: 2,
        percentComplete: 100,
        lastLessonSlug: "operators-and-expressions",
        continueLessonSlug: null,
      },
      ["variables-and-data-types", "operators-and-expressions"],
    );
    vi.stubGlobal("fetch", authAndCurriculum(curriculum));
    renderAt("/app");

    expect(await screen.findByText("You completed every available lesson")).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Continue lesson" })).toBeNull();
  });

  it("shows a retryable dashboard error", async () => {
    let curriculumCalls = 0;
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        if (request.method === "GET" && request.path === "/api/v1/auth/me") {
          return jsonResponse(learnerUser);
        }
        if (request.method === "GET" && request.path === "/api/v1/learning/curriculum") {
          curriculumCalls += 1;
          return curriculumCalls === 1
            ? problemResponse(500, "Server error")
            : jsonResponse(curriculumFixture);
        }
        return undefined;
      }),
    );
    renderAt("/app");

    expect(await screen.findByText("We could not load your learning path")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByText("0 of 2 lessons completed")).toBeTruthy();
    expect(curriculumCalls).toBe(2);
  });

  it("renders the curriculum hierarchy with published and coming-soon lessons", async () => {
    vi.stubGlobal("fetch", authAndCurriculum());
    renderAt("/app/learn");

    expect(await screen.findByRole("heading", { level: 1, name: "C# Foundations" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Your First C# Programs" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Making Decisions and Repeating Work" })).toBeTruthy();

    const variablesLink = screen.getByRole("link", { name: "Variables and Data Types" });
    expect(variablesLink.getAttribute("href")).toBe("/app/learn/variables-and-data-types");
    expect(screen.queryByRole("link", { name: "Conditionals: if, else and switch" })).toBeNull();
    expect(screen.getAllByText("Coming soon").length).toBe(2);
    expect(screen.getByText("0 of 2 published lessons completed")).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeTruthy();
  });

  it("requests localized curriculum content and renders Turkish labels", async () => {
    let acceptLanguage: string | undefined;
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        if (request.method === "GET" && request.path === "/api/v1/auth/me") {
          return jsonResponse(learnerUser);
        }
        if (request.method === "GET" && request.path === "/api/v1/learning/curriculum") {
          acceptLanguage = request.headers["accept-language"];
          return jsonResponse({
            ...curriculumFixture,
            course: { ...curriculumFixture.course, title: "C# Temelleri" },
          });
        }
        return undefined;
      }),
    );
    renderAt("/app/learn", "tr");

    expect(await screen.findByRole("heading", { level: 1, name: "C# Temelleri" })).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Sayfa yolu" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Ana içeriğe geç" })).toBeTruthy();
    expect(acceptLanguage).toBe("tr");
  });

  it("renders a lesson, records the view, checks exercises and completes the lesson", async () => {
    const calls: MockRequest[] = [];
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        calls.push(request);
        if (request.method === "GET" && request.path === "/api/v1/auth/me") {
          return jsonResponse(learnerUser);
        }
        if (request.method === "GET" && request.path === "/api/v1/learning/lessons/variables-and-data-types") {
          return jsonResponse(lessonFixture);
        }
        if (request.method === "POST" && request.path === "/api/v1/learning/lessons/variables-and-data-types/view") {
          return jsonResponse({ completed: false, completedAtUtc: null, lastViewedAtUtc: "2026-12-25T00:00:00Z" });
        }
        if (request.path.endsWith("/exercises/choose-decimal-type/check")) {
          return jsonResponse({
            correct: true,
            kind: "single-choice",
            staticCheck: false,
            message: "Correct. decimal is right for money.",
            explanation: "decimal stores base-10 fractions precisely.",
            requirements: [],
          });
        }
        if (request.path.endsWith("/exercises/declare-profile-variables/check")) {
          return jsonResponse({
            correct: false,
            kind: "code",
            staticCheck: true,
            message: "Some declarations are missing.",
            explanation: "The m suffix is required for decimal literals.",
            requirements: [
              { id: "studentName", label: "A string named studentName", satisfied: true },
              { id: "tuition", label: "A decimal named tuition with m", satisfied: false },
            ],
          });
        }
        if (request.method === "PUT" && request.path === "/api/v1/learning/lessons/variables-and-data-types/completion") {
          return jsonResponse({ completed: true, completedAtUtc: "2026-12-25T00:01:00Z", lastViewedAtUtc: "2026-12-25T00:01:00Z" });
        }
        return undefined;
      }),
    );
    renderAt("/app/learn/variables-and-data-types");

    expect(await screen.findByRole("heading", { level: 1, name: "Variables and Data Types" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "What is a variable?" })).toBeTruthy();
    expect(screen.getByText("int completedLessons = 3;")).toBeTruthy();
    expect(screen.getByRole("columnheader", { name: "Type" })).toBeTruthy();
    expect(screen.getByText("decimal price = 19.99;")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "What you will learn" })).toBeTruthy();

    await waitFor(() => {
      const viewCall = calls.find((call) => call.path.endsWith("/variables-and-data-types/view"));
      expect(viewCall).toBeTruthy();
      expect(viewCall?.headers["x-csrf-token"]).toBe("test-csrf-token");
    });

    const choiceHeading = screen.getByRole("heading", { level: 3, name: "Choose the right type for money" });
    const choiceArticle = choiceHeading.closest("article");
    expect(choiceArticle).toBeTruthy();
    fireEvent.click(within(choiceArticle!).getByRole("radio", { name: "decimal" }));
    fireEvent.click(within(choiceArticle!).getByRole("button", { name: "Check answer" }));

    expect(await within(choiceArticle!).findByText("Correct")).toBeTruthy();
    expect(within(choiceArticle!).getByText("decimal stores base-10 fractions precisely.")).toBeTruthy();
    const choiceCheck = calls.find((call) => call.path.endsWith("/choose-decimal-type/check"));
    expect(choiceCheck?.body).toEqual({ answer: "decimal" });

    const codeHeading = screen.getByRole("heading", { level: 3, name: "Declare a student profile" });
    const codeArticle = codeHeading.closest("article");
    expect(codeArticle).toBeTruthy();
    fireEvent.change(within(codeArticle!).getByLabelText("Your code"), {
      target: { value: 'string studentName = "Ada";' },
    });
    fireEvent.click(within(codeArticle!).getByRole("button", { name: "Check answer" }));

    expect(await within(codeArticle!).findByText("Not quite yet")).toBeTruthy();
    expect(within(codeArticle!).getByText("Requirement met")).toBeTruthy();
    expect(within(codeArticle!).getByText("Requirement missing")).toBeTruthy();
    const codeCheck = calls.find((call) => call.path.endsWith("/declare-profile-variables/check"));
    expect(codeCheck?.body).toEqual({ answer: 'string studentName = "Ada";' });

    fireEvent.click(screen.getByRole("button", { name: "Mark as complete" }));
    expect(await screen.findByText("Nice work. Your progress has been saved.")).toBeTruthy();
    const completionCall = calls.find((call) => call.method === "PUT" && call.path.endsWith("/completion"));
    expect(completionCall?.body).toEqual({ completed: true });
    expect(screen.getByRole("link", { name: "Continue to next lesson" }).getAttribute("href")).toBe(
      "/app/learn/operators-and-expressions",
    );
  });

  it("shows a not-found state for an unpublished or unknown lesson", async () => {
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        if (request.method === "GET" && request.path === "/api/v1/auth/me") {
          return jsonResponse(learnerUser);
        }
        if (request.method === "GET" && request.path.startsWith("/api/v1/learning/lessons/")) {
          return problemResponse(404, "Lesson not found.");
        }
        return undefined;
      }),
    );
    renderAt("/app/learn/missing-lesson");

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("Lesson not found");
    expect(screen.getByRole("link", { name: "Back to learning path" }).getAttribute("href")).toBe("/app/learn");
  });

  it("shows the profile and signs out", async () => {
    let logoutCalled = false;
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        if (request.method === "GET" && request.path === "/api/v1/auth/me") {
          return jsonResponse(learnerUser);
        }
        if (request.method === "GET" && request.path === "/api/v1/learning/curriculum") {
          return jsonResponse(curriculumFixture);
        }
        if (request.method === "POST" && request.path === "/api/v1/auth/logout") {
          logoutCalled = true;
          expect(request.headers["x-csrf-token"]).toBe("test-csrf-token");
          return new Response(null, { status: 204 });
        }
        return undefined;
      }),
    );
    renderAt("/app/profile");

    expect(await screen.findByRole("heading", { level: 1, name: "Profile" })).toBeTruthy();
    expect(screen.getAllByText("Ada").length).toBeGreaterThan(0);
    expect(screen.getByText("ada@example.com")).toBeTruthy();
    expect(screen.getByText("Learner")).toBeTruthy();
    expect(await screen.findByText("0 of 2 lessons completed (0%)")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => expect(logoutCalled).toBe(true));
    await waitFor(() => expect(window.location.pathname).toBe("/"));
  });
});
