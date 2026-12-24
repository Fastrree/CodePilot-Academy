import { apiRequest } from "./client";

export interface CurrentUser {
  userId: string;
  email: string;
  displayName: string;
  preferredLanguage: string;
  roles: string[];
}

export interface RegisterInput {
  email: string;
  password: string;
  displayName: string;
  preferredLanguage?: string;
}

export function fetchCurrentUser(): Promise<CurrentUser> {
  return apiRequest<CurrentUser>(
    "/api/v1/auth/me",
    { method: "GET", notifyUnauthorized: false },
  );
}

export function login(email: string, password: string, rememberMe: boolean): Promise<CurrentUser> {
  return apiRequest<CurrentUser>(
    "/api/v1/auth/login",
    {
      method: "POST",
      body: { email, password, rememberMe },
      csrf: true,
      notifyUnauthorized: false,
    },
  );
}

export function register(input: RegisterInput): Promise<{ message: string }> {
  return apiRequest<{ message: string }>("/api/v1/auth/register", {
    method: "POST",
    body: input,
    notifyUnauthorized: false,
  });
}

export function logout(): Promise<void> {
  return apiRequest<void>("/api/v1/auth/logout", {
    method: "POST",
    csrf: true,
    notifyUnauthorized: false,
  });
}

export function verifyEmail(userId: string, token: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>("/api/v1/auth/verify-email", {
    method: "POST",
    body: { userId, token },
    notifyUnauthorized: false,
  });
}

export function resendVerification(email: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>("/api/v1/auth/resend-verification", {
    method: "POST",
    body: { email },
    notifyUnauthorized: false,
  });
}

export function forgotPassword(email: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>("/api/v1/auth/forgot-password", {
    method: "POST",
    body: { email },
    notifyUnauthorized: false,
  });
}

export function resetPassword(email: string, token: string, newPassword: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>("/api/v1/auth/reset-password", {
    method: "POST",
    body: { email, token, newPassword },
    notifyUnauthorized: false,
  });
}
