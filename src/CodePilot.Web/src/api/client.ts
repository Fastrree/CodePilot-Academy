/**
 * Shared JSON API client: cookie credentials, CSRF header for mutations,
 * Accept-Language, RFC 9457 error mapping and a session-expiry event.
 */

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5080";

export type ApiErrorKind =
  | "network"
  | "unauthorized"
  | "forbidden"
  | "notFound"
  | "validation"
  | "rateLimited"
  | "badRequest"
  | "server"
  | "unexpected";

export class ApiError extends Error {
  readonly status: number;
  readonly kind: ApiErrorKind;
  readonly fieldErrors: Record<string, string[]>;

  constructor(
    message: string,
    options: { status?: number; kind: ApiErrorKind; fieldErrors?: Record<string, string[]> },
  ) {
    super(message);
    this.name = "ApiError";
    this.status = options.status ?? 0;
    this.kind = options.kind;
    this.fieldErrors = options.fieldErrors ?? {};
  }
}

export const UNAUTHORIZED_EVENT = "codepilot:unauthorized";

let cachedCsrfToken: string | null = null;

export function clearCsrfToken(): void {
  cachedCsrfToken = null;
}

interface ProblemDetailsShape {
  title?: unknown;
  errors?: unknown;
}

function extractFieldErrors(body: unknown): Record<string, string[]> {
  if (!body || typeof body !== "object" || !("errors" in body)) {
    return {};
  }
  const raw = (body as ProblemDetailsShape).errors;
  if (!raw || typeof raw !== "object") {
    return {};
  }

  const result: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (Array.isArray(value)) {
      result[key] = value.filter((item): item is string => typeof item === "string");
    }
  }
  return result;
}

function errorKindFor(status: number, hasFieldErrors: boolean): ApiErrorKind {
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 404) return "notFound";
  if (status === 429) return "rateLimited";
  if (status === 400) return hasFieldErrors ? "validation" : "badRequest";
  if (status >= 500) return "server";
  return "unexpected";
}

async function readResponseBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) {
    return null;
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

async function fetchCsrfToken(force: boolean): Promise<string> {
  if (cachedCsrfToken && !force) {
    return cachedCsrfToken;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/v1/auth/antiforgery/token`, {
      method: "GET",
      credentials: "include",
      headers: { Accept: "application/json" },
    });
  } catch {
    throw new ApiError("Network request failed", { kind: "network" });
  }

  if (!response.ok) {
    throw new ApiError("Could not obtain a security token", {
      status: response.status,
      kind: errorKindFor(response.status, false),
    });
  }

  const body = (await readResponseBody(response)) as { token?: unknown } | null;
  if (!body || typeof body.token !== "string" || body.token.length === 0) {
    throw new ApiError("Invalid security token response", { kind: "unexpected" });
  }
  cachedCsrfToken = body.token;
  return body.token;
}

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /** Send the antiforgery header (required for state-changing cookie endpoints). */
  csrf?: boolean;
  /** Overrides the Accept-Language header (defaults to the document language). */
  locale?: string;
  /** Dispatch the session-expired event on 401 (default true). */
  notifyUnauthorized?: boolean;
  /** Abort signal for cancelled loads. */
  signal?: AbortSignal;
}

function currentLocale(override?: string): string {
  if (override) {
    return override;
  }
  if (typeof document !== "undefined" && document.documentElement.lang) {
    return document.documentElement.lang;
  }
  return "en";
}

async function executeRequest<T>(path: string, options: ApiRequestOptions, csrfToken?: string): Promise<T> {
  const method = options.method ?? "GET";
  const headers: Record<string, string> = {
    Accept: "application/json",
    "Accept-Language": currentLocale(options.locale),
  };
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (csrfToken) {
    headers["X-CSRF-TOKEN"] = csrfToken;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      credentials: "include",
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new ApiError("Network request failed", { kind: "network" });
  }

  if (!response.ok) {
    const body = await readResponseBody(response);
    const fieldErrors = extractFieldErrors(body);
    const hasFieldErrors = Object.keys(fieldErrors).length > 0;
    const title =
      body && typeof body === "object" && "title" in body && typeof (body as ProblemDetailsShape).title === "string"
        ? (body as { title: string }).title
        : `Request failed with status ${response.status}`;
    const error = new ApiError(title, {
      status: response.status,
      kind: errorKindFor(response.status, hasFieldErrors),
      fieldErrors,
    });
    if (response.status === 401 && options.notifyUnauthorized !== false) {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    throw error;
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const body = await readResponseBody(response);
  return body as T;
}

/**
 * Performs an API request. Mutations first obtain an antiforgery token and
 * retry once with a fresh token if the server rejects it as stale/missing.
 */
export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const method = options.method ?? "GET";
  if (options.csrf && method !== "GET") {
    const token = await fetchCsrfToken(false);
    try {
      return await executeRequest<T>(path, options, token);
    } catch (error) {
      if (error instanceof ApiError && error.status === 400 && error.kind !== "validation") {
        const freshToken = await fetchCsrfToken(true);
        return await executeRequest<T>(path, options, freshToken);
      }
      throw error;
    }
  }
  return await executeRequest<T>(path, options);
}
