import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Button, Container, Heading, Spinner, Stack, Text } from "./components";
import { AuthProvider, useAuth } from "./auth/AuthProvider";
import { useLocale, type Namespace } from "./i18n";
import { AppShell } from "./layouts/AppShell";
import { PublicLayout } from "./layouts/PublicLayout";
import { DashboardPage } from "./pages/DashboardPage";
import { CurriculumPage } from "./pages/CurriculumPage";
import { LandingPage } from "./pages/LandingPage";
import { LessonPage } from "./pages/LessonPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProfilePage } from "./pages/ProfilePage";
import { ForgotPasswordPage } from "./pages/auth/ForgotPasswordPage";
import { LoginPage } from "./pages/auth/LoginPage";
import { RegisterPage } from "./pages/auth/RegisterPage";
import { ResetPasswordPage } from "./pages/auth/ResetPasswordPage";
import { VerifyEmailPage } from "./pages/auth/VerifyEmailPage";
import { Navigate, RouterProvider, matchPath, useLocation } from "./router";
import styles from "./app/AppRoutes.module.css";

const PUBLIC_NAMESPACES: readonly Namespace[] = [];
const AUTH_NAMESPACES: readonly Namespace[] = ["auth", "errors"];
const APP_NAMESPACES: readonly Namespace[] = ["learning", "errors"];
const AUTH_PATHS = new Set(["/login", "/register", "/verify-email", "/forgot-password", "/reset-password"]);

function useNamespacesReady(required: readonly Namespace[]) {
  const { ensureNamespaces, locale } = useLocale();
  const { i18n } = useTranslation();
  const [attempt, setAttempt] = useState(0);
  const readyNow = required.length === 0 || required.every((namespace) => i18n.hasResourceBundle(locale, namespace));
  const [state, setState] = useState<"loading" | "ready" | "error">(readyNow ? "ready" : "loading");

  useEffect(() => {
    if (required.length === 0 || required.every((namespace) => i18n.hasResourceBundle(locale, namespace))) {
      setState("ready");
      return;
    }

    let active = true;
    setState("loading");
    ensureNamespaces(required)
      .then(() => {
        if (active) {
          setState("ready");
        }
      })
      .catch(() => {
        if (active) {
          setState("error");
        }
      });
    return () => {
      active = false;
    };
  }, [attempt, ensureNamespaces, i18n, locale, required]);

  const effectiveState = state === "error" ? "error" : readyNow ? "ready" : "loading";
  return { state: effectiveState, retry: () => setAttempt((value) => value + 1) };
}

function FullPageLoading({ label }: { label: string }) {
  return (
    <div className={styles.fullPageState} role="status">
      <Spinner size="lg" label={label} />
    </div>
  );
}

function ProtectedApp({ children }: { children: ReactNode }) {
  const { t } = useTranslation(["app", "common", "errors"]);
  const { status, user, error, refresh, logout } = useAuth();
  const { pathname, search } = useLocation();

  if (status === "loading") {
    return <FullPageLoading label={t("loading", { ns: "common" })} />;
  }

  if (status === "error" || error) {
    return (
      <PublicLayout>
        <Container size="sm" className={styles.accessDenied}>
          <Alert variant="danger" title={t("unexpected", { ns: "errors" })}>
            <Stack gap="3">
              <Text size="sm">{t("dashboard.loadErrorBody")}</Text>
              <div>
                <Button variant="secondary" onClick={() => void refresh()}>
                  {t("actions.retry", { ns: "common" })}
                </Button>
              </div>
            </Stack>
          </Alert>
        </Container>
      </PublicLayout>
    );
  }

  if (status === "anonymous") {
    const returnTo = encodeURIComponent(`${pathname}${search}`);
    return <Navigate to={`/login?returnTo=${returnTo}`} replace />;
  }

  if (!user?.roles.includes("learner")) {
    return (
      <PublicLayout>
        <Container size="sm" className={styles.accessDenied}>
          <Stack gap="4">
            <Heading level={1} size="2xl">
              {t("accessDenied.title")}
            </Heading>
            <Text tone="secondary">{t("accessDenied.body", { email: user?.email ?? "" })}</Text>
            <div>
              <Button variant="secondary" onClick={() => void logout()}>
                {t("accessDenied.signOut")}
              </Button>
            </div>
          </Stack>
        </Container>
      </PublicLayout>
    );
  }

  return <AppShell>{children}</AppShell>;
}

function AppRoutes() {
  const { t } = useTranslation(["common", "errors"]);
  const { pathname, search } = useLocation();
  const { status } = useAuth();

  const isAppRoute = pathname === "/app" || pathname.startsWith("/app/");
  const isAuthRoute = AUTH_PATHS.has(pathname);
  const required = isAppRoute ? APP_NAMESPACES : isAuthRoute ? AUTH_NAMESPACES : PUBLIC_NAMESPACES;
  const namespaces = useNamespacesReady(required);

  const previousPath = useRef(pathname);
  useEffect(() => {
    if (namespaces.state !== "ready" || previousPath.current === pathname) {
      return;
    }
    previousPath.current = pathname;
    const main = document.getElementById("main-content");
    if (main) {
      main.focus({ preventScroll: true });
    }
  }, [namespaces.state, pathname]);

  if (namespaces.state === "loading") {
    return <FullPageLoading label={t("loading", { ns: "common" })} />;
  }

  if (namespaces.state === "error") {
    return (
      <div className={styles.routeState}>
        <div className={styles.stateCard}>
          <Alert variant="danger" title={t("unexpected", { ns: "errors" })}>
            <Stack gap="3">
              <Text size="sm">{t("network.unreachable", { ns: "errors" })}</Text>
              <div>
                <Button variant="secondary" onClick={namespaces.retry}>
                  {t("actions.retry", { ns: "common" })}
                </Button>
              </div>
            </Stack>
          </Alert>
        </div>
      </div>
    );
  }

  if (pathname === "/") {
    return (
      <PublicLayout>
        <LandingPage />
      </PublicLayout>
    );
  }

  if (pathname === "/login") {
    if (status === "authenticated") {
      const params = new URLSearchParams(search);
      const returnTo = params.get("returnTo");
      const target = returnTo && returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/app";
      return <Navigate to={target} replace />;
    }
    return (
      <PublicLayout>
        <LoginPage />
      </PublicLayout>
    );
  }

  if (pathname === "/register") {
    if (status === "authenticated") {
      return <Navigate to="/app" replace />;
    }
    return (
      <PublicLayout>
        <RegisterPage />
      </PublicLayout>
    );
  }

  if (pathname === "/verify-email") {
    return (
      <PublicLayout>
        <VerifyEmailPage />
      </PublicLayout>
    );
  }

  if (pathname === "/forgot-password") {
    return (
      <PublicLayout>
        <ForgotPasswordPage />
      </PublicLayout>
    );
  }

  if (pathname === "/reset-password") {
    return (
      <PublicLayout>
        <ResetPasswordPage />
      </PublicLayout>
    );
  }

  if (pathname === "/app") {
    return (
      <ProtectedApp>
        <DashboardPage />
      </ProtectedApp>
    );
  }

  if (pathname === "/app/learn") {
    return (
      <ProtectedApp>
        <CurriculumPage />
      </ProtectedApp>
    );
  }

  const lessonMatch = matchPath("/app/learn/:slug", pathname);
  if (lessonMatch) {
    return (
      <ProtectedApp>
        <LessonPage slug={lessonMatch.params.slug} />
      </ProtectedApp>
    );
  }

  if (pathname === "/app/profile") {
    return (
      <ProtectedApp>
        <ProfilePage />
      </ProtectedApp>
    );
  }

  return (
    <PublicLayout>
      <NotFoundPage />
    </PublicLayout>
  );
}

export function App() {
  return (
    <RouterProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </RouterProvider>
  );
}
