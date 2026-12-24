import { vi } from "vitest";

export interface MockRequest {
  url: string;
  path: string;
  method: string;
  headers: Record<string, string>;
  body: unknown;
}

export function jsonResponse(
  body: unknown,
  status = 200,
  headers: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

export function problemResponse(
  status: number,
  title: string,
  errors?: Record<string, string[]>,
): Response {
  return jsonResponse(
    { title, status, ...(errors ? { errors } : {}) },
    status,
    { "Content-Type": "application/problem+json" },
  );
}

export type ApiMockHandler = (request: MockRequest) => Response | Promise<Response> | undefined;

/**
 * Builds a `fetch` stub for API calls. The antiforgery token endpoint is handled
 * automatically unless a test overrides it; unhandled requests fail loudly.
 */
export function createApiMock(handler: ApiMockHandler) {
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    const parsed = new URL(url);
    const headers: Record<string, string> = {};
    new Headers(init?.headers).forEach((value, key) => {
      headers[key.toLowerCase()] = value;
    });
    let body: unknown;
    if (typeof init?.body === "string") {
      try {
        body = JSON.parse(init.body) as unknown;
      } catch {
        body = init.body;
      }
    }
    const request: MockRequest = {
      url,
      path: `${parsed.pathname}${parsed.search}`,
      method: (init?.method ?? "GET").toUpperCase(),
      headers,
      body,
    };

    if (request.method === "GET" && request.path === "/api/v1/auth/antiforgery/token") {
      return jsonResponse({ token: "test-csrf-token" });
    }

    const response = await handler(request);
    if (!response) {
      throw new Error(`Unhandled API request: ${request.method} ${request.path}`);
    }
    return response;
  });
}

export const anonymousUserHandler = (request: MockRequest): Response | undefined => {
  if (request.method === "GET" && request.path === "/api/v1/auth/me") {
    return problemResponse(401, "Not authenticated.");
  }
  return undefined;
};
