import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "../../App";
import type { LocaleCode } from "../../i18n";
import { AppTestProviders } from "../../test/app-i18n";
import { createApiMock, jsonResponse, problemResponse, type MockRequest } from "../../test/fetch-mock";
import { curriculumFixture, learnerUser } from "../../test/fixtures";

function renderAt(path: string, locale: LocaleCode = "en") {
  window.history.replaceState({}, "", path);
  return render(
    <AppTestProviders locale={locale}>
      <App />
    </AppTestProviders>,
  );
}

function anonymousMe(request: MockRequest) {
  if (request.method === "GET" && request.path === "/api/v1/auth/me") {
    return problemResponse(401, "Not authenticated.");
  }
  return undefined;
}

describe("authentication pages", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    window.localStorage.clear();
    window.history.replaceState({}, "", "/");
  });

  it("shows the cockpit showcase beside the sign-in form", () => {
    vi.stubGlobal("fetch", createApiMock((request) => anonymousMe(request)));
    renderAt("/login");

    expect(screen.getByRole("heading", { level: 1, name: "Welcome back" })).toBeTruthy();
    expect(screen.getByText("Your cockpit for learning C#.")).toBeTruthy();
    expect(screen.getByText("Static exercise checks, clearly marked")).toBeTruthy();
  });

  it("signs in and follows a safe returnTo path", async () => {
    let loginRequest: MockRequest | undefined;
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        const me = anonymousMe(request);
        if (me) return me;
        if (request.method === "POST" && request.path === "/api/v1/auth/login") {
          loginRequest = request;
          return jsonResponse(learnerUser);
        }
        if (request.method === "GET" && request.path === "/api/v1/learning/curriculum") {
          return jsonResponse(curriculumFixture);
        }
        return undefined;
      }),
    );
    renderAt("/login?returnTo=%2Fapp%2Flearn");

    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: "ada@example.com" } });
    fireEvent.change(screen.getByLabelText(/^Password/), { target: { value: "Str0ngPassword!" } });
    fireEvent.click(screen.getByRole("checkbox", { name: "Keep me signed in on this device" }));
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("heading", { level: 1, name: "C# Foundations" })).toBeTruthy();
    expect(window.location.pathname).toBe("/app/learn");
    expect(loginRequest?.headers["x-csrf-token"]).toBe("test-csrf-token");
    expect(loginRequest?.body).toEqual({
      email: "ada@example.com",
      password: "Str0ngPassword!",
      rememberMe: true,
    });
  });

  it("shows a localized error for invalid credentials", async () => {
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        const me = anonymousMe(request);
        if (me) return me;
        if (request.method === "POST" && request.path === "/api/v1/auth/login") {
          return problemResponse(401, "Invalid email or password.");
        }
        return undefined;
      }),
    );
    renderAt("/login");

    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: "ada@example.com" } });
    fireEvent.change(screen.getByLabelText(/^Password/), { target: { value: "wrong-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText(/Invalid email or password/i)).toBeTruthy();
    expect(window.location.pathname).toBe("/login");
  });

  it("validates required login fields before calling the API", async () => {
    const fetchMock = createApiMock((request) => anonymousMe(request));
    vi.stubGlobal("fetch", fetchMock);
    renderAt("/login");

    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Email is required.")).toBeTruthy();
    expect(screen.getByText("Password is required.")).toBeTruthy();
    expect(fetchMock.mock.calls.some(([input]) => String(input).endsWith("/api/v1/auth/login"))).toBe(false);
  });

  it("registers in Turkish and sends the active locale as preferred language", async () => {
    let registerRequest: MockRequest | undefined;
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        const me = anonymousMe(request);
        if (me) return me;
        if (request.method === "POST" && request.path === "/api/v1/auth/register") {
          registerRequest = request;
          return jsonResponse({ message: "ok" }, 202);
        }
        return undefined;
      }),
    );
    renderAt("/register", "tr");

    fireEvent.change(screen.getByLabelText(/Görünen ad/), { target: { value: "Ada" } });
    fireEvent.change(screen.getByLabelText(/E-posta/), { target: { value: "ada@example.com" } });
    fireEvent.change(screen.getByLabelText(/Parola/), { target: { value: "Str0ngPassword!" } });
    fireEvent.click(screen.getByRole("button", { name: "Hesap oluştur" }));

    expect(await screen.findByRole("heading", { level: 1, name: "E-postanızı kontrol edin" })).toBeTruthy();
    expect(registerRequest?.body).toEqual({
      email: "ada@example.com",
      password: "Str0ngPassword!",
      displayName: "Ada",
      preferredLanguage: "tr",
    });
    expect(screen.getByRole("link", { name: "Giriş sayfasına git" }).getAttribute("href")).toBe("/login");
  });

  it("maps server registration validation errors to localized field messages", async () => {
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        const me = anonymousMe(request);
        if (me) return me;
        if (request.method === "POST" && request.path === "/api/v1/auth/register") {
          return problemResponse(400, "One or more validation errors occurred.", {
            Password: ["Passwords must have at least one non alphanumeric character."],
          });
        }
        return undefined;
      }),
    );
    renderAt("/register");

    fireEvent.change(screen.getByLabelText(/Display name/), { target: { value: "Ada" } });
    fireEvent.change(screen.getByLabelText(/^Email/), { target: { value: "ada@example.com" } });
    fireEvent.change(screen.getByLabelText(/^Password/), { target: { value: "alllowercasepassword" } });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText("Use uppercase, lowercase, a number and a symbol.")).toBeTruthy();
  });

  it("confirms an email from the verification link", async () => {
    let verifyRequest: MockRequest | undefined;
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        const me = anonymousMe(request);
        if (me) return me;
        if (request.method === "POST" && request.path === "/api/v1/auth/verify-email") {
          verifyRequest = request;
          return jsonResponse({ message: "confirmed" });
        }
        return undefined;
      }),
    );
    renderAt("/verify-email?userId=11111111-1111-1111-1111-111111111111&token=abc123");

    expect(await screen.findByText("Email confirmed")).toBeTruthy();
    expect(verifyRequest?.body).toEqual({
      userId: "11111111-1111-1111-1111-111111111111",
      token: "abc123",
    });
    expect(screen.getByRole("link", { name: "Go to sign in" }).getAttribute("href")).toBe("/login");
  });

  it("handles a missing verification link and lets the user resend the email", async () => {
    let resendRequest: MockRequest | undefined;
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        const me = anonymousMe(request);
        if (me) return me;
        if (request.method === "POST" && request.path === "/api/v1/auth/resend-verification") {
          resendRequest = request;
          return jsonResponse({ message: "sent" }, 202);
        }
        return undefined;
      }),
    );
    renderAt("/verify-email");

    expect(screen.getByText("This confirmation link is incomplete.")).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: "ada@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Resend confirmation email" }));

    expect(
      await screen.findByText("If the address is registered and unconfirmed, a new link has been sent."),
    ).toBeTruthy();
    expect(resendRequest?.body).toEqual({ email: "ada@example.com" });
  });

  it("shows an error when email confirmation fails", async () => {
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        const me = anonymousMe(request);
        if (me) return me;
        if (request.method === "POST" && request.path === "/api/v1/auth/verify-email") {
          return problemResponse(400, "The token is invalid or has expired.");
        }
        return undefined;
      }),
    );
    renderAt("/verify-email?userId=11111111-1111-1111-1111-111111111111&token=expired");

    expect(await screen.findByText("We could not confirm your email")).toBeTruthy();
    expect(screen.getByText(/invalid or has expired/i)).toBeTruthy();
  });

  it("requests a password reset with a uniform success message", async () => {
    let forgotRequest: MockRequest | undefined;
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        const me = anonymousMe(request);
        if (me) return me;
        if (request.method === "POST" && request.path === "/api/v1/auth/forgot-password") {
          forgotRequest = request;
          return jsonResponse({ message: "sent" }, 202);
        }
        return undefined;
      }),
    );
    renderAt("/forgot-password");

    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: "ada@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));

    expect(await screen.findByRole("heading", { level: 1, name: "Check your email" })).toBeTruthy();
    expect(forgotRequest?.body).toEqual({ email: "ada@example.com" });
  });

  it("resets the password after validating the confirmation field", async () => {
    let resetRequest: MockRequest | undefined;
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        const me = anonymousMe(request);
        if (me) return me;
        if (request.method === "POST" && request.path === "/api/v1/auth/reset-password") {
          resetRequest = request;
          return jsonResponse({ message: "reset" });
        }
        return undefined;
      }),
    );
    renderAt("/reset-password?email=ada%40example.com&token=reset-token");

    fireEvent.change(screen.getByLabelText(/^New password/), { target: { value: "N3wStr0ngPass!" } });
    fireEvent.change(screen.getByLabelText(/^Confirm password/), { target: { value: "different-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Reset password" }));
    expect(await screen.findByText("Passwords do not match.")).toBeTruthy();
    expect(resetRequest).toBeUndefined();

    fireEvent.change(screen.getByLabelText(/^Confirm password/), { target: { value: "N3wStr0ngPass!" } });
    fireEvent.click(screen.getByRole("button", { name: "Reset password" }));

    expect(await screen.findByRole("heading", { level: 1, name: "Password updated" })).toBeTruthy();
    expect(resetRequest?.body).toEqual({
      email: "ada@example.com",
      token: "reset-token",
      newPassword: "N3wStr0ngPass!",
    });
  });

  it("shows an invalid-link message when the reset link is incomplete", () => {
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => anonymousMe(request)),
    );
    renderAt("/reset-password");

    expect(screen.getByText("This reset link is incomplete or invalid.")).toBeTruthy();
  });

  it("does not redirect to an external returnTo URL after sign in", async () => {
    vi.stubGlobal(
      "fetch",
      createApiMock((request) => {
        const me = anonymousMe(request);
        if (me) return me;
        if (request.method === "POST" && request.path === "/api/v1/auth/login") {
          return jsonResponse(learnerUser);
        }
        if (request.method === "GET" && request.path === "/api/v1/learning/curriculum") {
          return jsonResponse(curriculumFixture);
        }
        return undefined;
      }),
    );
    renderAt("/login?returnTo=https%3A%2F%2Fevil.example");

    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: "ada@example.com" } });
    fireEvent.change(screen.getByLabelText(/^Password/), { target: { value: "Str0ngPassword!" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("heading", { level: 1, name: "Welcome back, Ada" })).toBeTruthy();
    await waitFor(() => expect(window.location.pathname).toBe("/app"));
  });
});
