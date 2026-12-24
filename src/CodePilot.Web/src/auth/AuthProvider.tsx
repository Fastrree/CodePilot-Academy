import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import * as authApi from "../api/auth";
import { ApiError, clearCsrfToken, UNAUTHORIZED_EVENT } from "../api/client";
import type { CurrentUser, RegisterInput } from "../api/auth";

export type AuthStatus = "loading" | "authenticated" | "anonymous" | "error";

export interface AuthContextValue {
  status: AuthStatus;
  user: CurrentUser | null;
  /** True when the initial session check failed for a non-401 reason. */
  error: boolean;
  login: (email: string, password: string, rememberMe: boolean) => Promise<CurrentUser>;
  register: (input: RegisterInput) => Promise<{ message: string }>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Owns the authenticated session for the SPA. Identity comes from the server
 * (`GET /api/v1/auth/me`); the client never stores credentials or tokens in
 * browser storage. A 401 from any API call marks the session anonymous so
 * protected routes redirect to sign-in.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [error, setError] = useState(false);
  const sequence = useRef(0);

  const refresh = useCallback(async () => {
    const token = sequence.current + 1;
    sequence.current = token;
    setError(false);
    setStatus("loading");
    try {
      const current = await authApi.fetchCurrentUser();
      if (sequence.current !== token) {
        return;
      }
      setUser(current);
      setStatus("authenticated");
    } catch (caught) {
      if (sequence.current !== token) {
        return;
      }
      if (caught instanceof ApiError && caught.kind === "unauthorized") {
        setUser(null);
        setStatus("anonymous");
        return;
      }
      setUser(null);
      setError(true);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const onUnauthorized = () => {
      sequence.current += 1;
      setUser(null);
      setError(false);
      setStatus("anonymous");
    };
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, []);

  const login = useCallback(async (email: string, password: string, rememberMe: boolean) => {
    const current = await authApi.login(email, password, rememberMe);
    // Sign-in rotates the ambient cookie state; fetch a fresh antiforgery token for
    // subsequent learner mutations instead of reusing the pre-login one.
    clearCsrfToken();
    sequence.current += 1;
    setUser(current);
    setError(false);
    setStatus("authenticated");
    return current;
  }, []);

  const register = useCallback((input: RegisterInput) => authApi.register(input), []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // A missing/expired session is already signed out; clear local state either way.
    } finally {
      clearCsrfToken();
      sequence.current += 1;
      setUser(null);
      setError(false);
      setStatus("anonymous");
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, error, login, register, logout, refresh }),
    [error, login, logout, refresh, register, status, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
