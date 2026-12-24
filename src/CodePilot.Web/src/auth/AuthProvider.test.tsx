import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthProvider, useAuth } from "./AuthProvider";
import { UNAUTHORIZED_EVENT } from "../api/client";
import { createApiMock, jsonResponse, problemResponse } from "../test/fetch-mock";
import { learnerUser } from "../test/fixtures";

function AuthProbe() {
  const { status, user, error, login, logout, refresh } = useAuth();
  return (
    <div>
      <span data-testid="status">{status}</span>
      <span data-testid="user">{user?.displayName ?? "none"}</span>
      <span data-testid="error">{error ? "yes" : "no"}</span>
      <button type="button" onClick={() => void login("ada@example.com", "Str0ngPassword!", true)}>
        Log in
      </button>
      <button type="button" onClick={() => void logout()}>
        Log out
      </button>
      <button type="button" onClick={() => void refresh()}>
        Refresh
      </button>
    </div>
  );
}

function renderAuth() {
  return render(
    <AuthProvider>
      <AuthProbe />
    </AuthProvider>,
  );
}

describe("AuthProvider", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("loads the current user from /me on mount", async () => {
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        if (request.method === "GET" && request.path === "/api/v1/auth/me") {
          return jsonResponse(learnerUser);
        }
        return undefined;
      }),
    );
    renderAuth();

    expect(screen.getByTestId("status").textContent).toBe("loading");
    await waitFor(() => expect(screen.getByTestId("status").textContent).toBe("authenticated"));
    expect(screen.getByTestId("user").textContent).toBe("Ada");
  });

  it("treats a 401 from /me as anonymous", async () => {
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        if (request.method === "GET" && request.path === "/api/v1/auth/me") {
          return problemResponse(401, "Not authenticated.");
        }
        return undefined;
      }),
    );
    renderAuth();

    await waitFor(() => expect(screen.getByTestId("status").textContent).toBe("anonymous"));
    expect(screen.getByTestId("user").textContent).toBe("none");
  });

  it("surfaces a non-401 session error and recovers on refresh", async () => {
    let meCalls = 0;
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        if (request.method === "GET" && request.path === "/api/v1/auth/me") {
          meCalls += 1;
          return meCalls === 1 ? problemResponse(503, "Unavailable") : jsonResponse(learnerUser);
        }
        return undefined;
      }),
    );
    renderAuth();

    await waitFor(() => expect(screen.getByTestId("status").textContent).toBe("error"));
    expect(screen.getByTestId("error").textContent).toBe("yes");

    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
    await waitFor(() => expect(screen.getByTestId("status").textContent).toBe("authenticated"));
    expect(screen.getByTestId("user").textContent).toBe("Ada");
  });

  it("logs in with a CSRF token and logs out", async () => {
    const requests: string[] = [];
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        requests.push(`${request.method} ${request.path}`);
        if (request.method === "GET" && request.path === "/api/v1/auth/me") {
          return problemResponse(401, "Not authenticated.");
        }
        if (request.method === "POST" && request.path === "/api/v1/auth/login") {
          expect(request.headers["x-csrf-token"]).toBe("test-csrf-token");
          expect(request.body).toEqual({
            email: "ada@example.com",
            password: "Str0ngPassword!",
            rememberMe: true,
          });
          return jsonResponse(learnerUser);
        }
        if (request.method === "POST" && request.path === "/api/v1/auth/logout") {
          expect(request.headers["x-csrf-token"]).toBe("test-csrf-token");
          return new Response(null, { status: 204 });
        }
        return undefined;
      }),
    );
    renderAuth();
    await waitFor(() => expect(screen.getByTestId("status").textContent).toBe("anonymous"));

    fireEvent.click(screen.getByRole("button", { name: "Log in" }));
    await waitFor(() => expect(screen.getByTestId("status").textContent).toBe("authenticated"));

    fireEvent.click(screen.getByRole("button", { name: "Log out" }));
    await waitFor(() => expect(screen.getByTestId("status").textContent).toBe("anonymous"));
    expect(requests).toContain("POST /api/v1/auth/login");
    expect(requests).toContain("POST /api/v1/auth/logout");
  });

  it("marks the session anonymous when an API call reports 401", async () => {
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        if (request.method === "GET" && request.path === "/api/v1/auth/me") {
          return jsonResponse(learnerUser);
        }
        return undefined;
      }),
    );
    renderAuth();
    await waitFor(() => expect(screen.getByTestId("status").textContent).toBe("authenticated"));

    window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));

    await waitFor(() => expect(screen.getByTestId("status").textContent).toBe("anonymous"));
    expect(screen.getByTestId("user").textContent).toBe("none");
  });
});
