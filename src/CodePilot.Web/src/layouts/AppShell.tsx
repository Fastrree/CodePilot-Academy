import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { AppThemeToggle } from "../app/AppThemeToggle";
import { LanguageSwitcher } from "../app/LanguageSwitcher";
import { useAuth } from "../auth/AuthProvider";
import { brand } from "../brand";
import { Container, DropdownMenu, Inline, Text } from "../components";
import { Link, useLocation, useNavigate } from "../router";
import { BrandMark } from "./PublicLayout";
import styles from "./AppShell.module.css";

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  const isDashboard = pathname === "/app";
  const isLearning = pathname.startsWith("/app/learn");
  const isProfile = pathname.startsWith("/app/profile");

  const handleSignOut = async () => {
    if (signingOut) {
      return;
    }
    setSigningOut(true);
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <div className={styles.page}>
      <a href="#main-content" className={styles.skipLink}>
        {t("skipToContent")}
      </a>
      <header className={styles.header}>
        <Container size="xl" className={styles.headerInner}>
          <Link to="/app" className={styles.brand}>
            <BrandMark />
            <span className={styles.brandName}>{brand.name}</span>
          </Link>

          <nav className={styles.nav} aria-label={t("shell.primaryNav")}>
            <Link
              to="/app"
              className={`${styles.navLink} ${isDashboard ? styles.navLinkActive : ""}`}
              aria-current={isDashboard ? "page" : undefined}
            >
              {t("shell.dashboard")}
            </Link>
            <Link
              to="/app/learn"
              className={`${styles.navLink} ${isLearning ? styles.navLinkActive : ""}`}
              aria-current={isLearning ? "page" : undefined}
            >
              {t("shell.learn")}
            </Link>
            <Link
              to="/app/profile"
              className={`${styles.navLink} ${isProfile ? styles.navLinkActive : ""}`}
              aria-current={isProfile ? "page" : undefined}
            >
              {t("shell.profile")}
            </Link>
          </nav>

          <div className={styles.actions}>
            <AppThemeToggle />
            <LanguageSwitcher />
            <DropdownMenu
              label={user?.displayName ?? t("shell.profile")}
              align="end"
              items={[
                {
                  label: t("shell.profile"),
                  onSelect: () => navigate("/app/profile"),
                },
                {
                  label: signingOut ? t("shell.signingOut") : t("shell.signOut"),
                  onSelect: () => void handleSignOut(),
                  disabled: signingOut,
                  destructive: true,
                },
              ]}
            />
          </div>
        </Container>
      </header>

      <main id="main-content" tabIndex={-1} className={styles.main}>
        <Container size="xl" className={styles.mainInner}>
          {children}
        </Container>
      </main>

      <footer className={styles.footer}>
        <Container size="xl">
          <Inline justify="between" wrap gap="3">
            <Text size="sm" tone="secondary">
              © {new Date().getFullYear()} {brand.name}
            </Text>
            <Text size="sm" tone="secondary">
              {t("slogan", { ns: "app" })}
            </Text>
          </Inline>
        </Container>
      </footer>
    </div>
  );
}
