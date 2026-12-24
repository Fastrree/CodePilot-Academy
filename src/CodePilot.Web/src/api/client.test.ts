import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  API_BASE_URL,
  ApiError,
  UNAUTHORIZED_EVENT,
  apiRequest,
  clearCsrfToken,
} from "./client";
import { createApiMock, jsonResponse, problemResponse } from "../test/fetch-mock";

describe("api client", () => {
  beforeEach(() => {
    clearCsrfToken();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    clearCsrfToken();
  });

  it("sends credentials, Accept-Language and JSON headers on GET", async () => {
    let captured: { url: string; init?: RequestInit } | undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        captured = { url: String(input), init };
        return jsonResponse({ ok: true });
      }),
    );

    const result = await apiRequest<{ ok: boolean }>("/api/v1/learning/curriculum", { locale: "tr" });

    expect(result).toEqual({ ok: true });
    expect(captured?.url).toBe(`${API_BASE_URL}/api/v1/learning/curriculum`);
    expect(captured?.init?.credentials).toBe("include");
    const headers = new Headers(captured?.init?.headers);
    expect(headers.get("Accept-Language")).toBe("tr");
    expect(headers.get("X-CSRF-TOKEN")).toBeNull();
  });

  it("fetches and caches an antiforgery token for mutations", async () => {
    const fetchMock = createApiMock((request) => {
      if (request.method === "POST" && request.path === "/api/v1/learning/lessons/x/view") {
        return jsonResponse({ completed: false, completedAtUtc: null, lastViewedAtUtc: "2026-12-25T00:00:00Z" });
      }
      return undefined;
    });
    vi.stubGlobal("fetch", fetchMock);

    await apiRequest("/api/v1/learning/lessons/x/view", { method: "POST", csrf: true, locale: "en" });
    await apiRequest("/api/v1/learning/lessons/x/view", { method: "POST", csrf: true, locale: "en" });

    const tokenCalls = fetchMock.mock.calls.filter(([input]) =>
      String(input).endsWith("/api/v1/auth/antiforgery/token"),
    );
    expect(tokenCalls).toHaveLength(1);

    const mutationCall = fetchMock.mock.calls.find(([input]) => String(input).endsWith("/view"));
    const headers = new Headers((mutationCall?.[1] as RequestInit | undefined)?.headers);
    expect(headers.get("X-CSRF-TOKEN")).toBe("test-csrf-token");
  });

  it("retries once with a fresh token when the server rejects a stale antiforgery token", async () => {
    let tokenRequests = 0;
    let mutationAttempts = 0;
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith("/api/v1/auth/antiforgery/token")) {
        tokenRequests += 1;
        return jsonResponse({ token: `token-${tokenRequests}` });
      }
      mutationAttempts += 1;
      const token = new Headers(init?.headers).get("X-CSRF-TOKEN");
      if (token === "token-1") {
        return problemResponse(400, "Invalid or missing anti-forgery token.");
      }
      return jsonResponse({ completed: true, completedAtUtc: "2026-12-25T00:00:00Z", lastViewedAtUtc: null });
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await apiRequest<{ completed: boolean }>("/api/v1/learning/lessons/x/completion", {
      method: "PUT",
      body: { completed: true },
      csrf: true,
    });

    expect(result.completed).toBe(true);
    expect(tokenRequests).toBe(2);
    expect(mutationAttempts).toBe(2);
  });

  it("maps RFC 9457 errors and dispatches the unauthorized event on 401", async () => {
    const unauthorized = vi.fn();
    window.addEventListener(UNAUTHORIZED_EVENT, unauthorized);
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        if (request.path === "/api/v1/auth/me") return problemResponse(401, "Not authenticated.");
        if (request.path === "/api/v1/forbidden") return problemResponse(403, "Forbidden.");
        if (request.path === "/api/v1/missing") return problemResponse(404, "Not found.");
        if (request.path === "/api/v1/limited") return problemResponse(429, "Too many requests.");
        if (request.path === "/api/v1/broken") return problemResponse(500, "Server error.");
        if (request.path === "/api/v1/validation") {
          return problemResponse(400, "Validation failed", { Email: ["Email is required."] });
        }
        return undefined;
      }),
    );

    await expect(apiRequest("/api/v1/auth/me", { notifyUnauthorized: false })).rejects.toMatchObject({
      kind: "unauthorized",
      status: 401,
    });
    expect(unauthorized).not.toHaveBeenCalled();

    await expect(apiRequest("/api/v1/forbidden")).rejects.toMatchObject({ kind: "forbidden", status: 403 });
    await expect(apiRequest("/api/v1/missing")).rejects.toMatchObject({ kind: "notFound", status: 404 });
    await expect(apiRequest("/api/v1/limited")).rejects.toMatchObject({ kind: "rateLimited", status: 429 });
    await expect(apiRequest("/api/v1/broken")).rejects.toMatchObject({ kind: "server", status: 500 });

    const validationError = await apiRequest("/api/v1/validation").catch((error: unknown) => error);
    expect(validationError).toBeInstanceOf(ApiError);
    expect(validationError).toMatchObject({
      kind: "validation",
      status: 400,
      fieldErrors: { Email: ["Email is required."] },
    });
    window.removeEventListener(UNAUTHORIZED_EVENT, unauthorized);
  });

  it("dispatches the unauthorized event for a 401 on a normal request", async () => {
    const unauthorized = vi.fn();
    window.addEventListener(UNAUTHORIZED_EVENT, unauthorized);
    vi.stubGlobal(
      "fetch",
      createApiMock(() => problemResponse(401, "Not authenticated.")),
    );

    await expect(apiRequest("/api/v1/learning/curriculum")).rejects.toMatchObject({ kind: "unauthorized" });
    expect(unauthorized).toHaveBeenCalledTimes(1);
    window.removeEventListener(UNAUTHORIZED_EVENT, unauthorized);
  });

  it("maps network failures to a network ApiError", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new TypeError("Failed to fetch"))));

    await expect(apiRequest("/api/v1/learning/curriculum")).rejects.toMatchObject({
      kind: "network",
      status: 0,
    });
  });

  it("returns undefined for 204 responses", async () => {
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        if (request.method === "POST" && request.path === "/api/v1/auth/logout") {
          return new Response(null, { status: 204 });
        }
        return undefined;
      }),
    );

    await expect(apiRequest<void>("/api/v1/auth/logout", { method: "POST", csrf: true })).resolves.toBeUndefined();
  });
});
