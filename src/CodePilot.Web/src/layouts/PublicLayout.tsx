import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { AppThemeToggle } from "../app/AppThemeToggle";
import { LanguageSwitcher } from "../app/LanguageSwitcher";
import { useAuth } from "../auth/AuthProvider";
import { brand } from "../brand";
import { Container, Inline, Text } from "../components";
import { Link } from "../router";
import styles from "./PublicLayout.module.css";

export function BrandMark() {
  return (
    <span className={styles.logo} aria-hidden="true">
      CP
    </span>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const { status } = useAuth();

  return (
    <div className={styles.page}>
      <a href="#main-content" className={styles.skipLink}>
        {t("skipToContent")}
      </a>
      <header className={styles.header}>
        <Container size="xl" className={styles.headerInner}>
          <Link to="/" className={styles.brand}>
            <BrandMark />
            <span className={styles.brandName}>{brand.name}</span>
          </Link>

          <div className={styles.actions}>
            <AppThemeToggle />
            <LanguageSwitcher />
            {status === "authenticated" ? (
              <Link to="/app" className={styles.primaryLink}>
                {t("shell.dashboard")}
              </Link>
            ) : (
              <div className={styles.authLinks}>
                <Link to="/login" className={styles.secondaryLink}>
                  {t("landing.secondaryCta", { ns: "app" })}
                </Link>
                <Link to="/register" className={styles.primaryLink}>
                  {t("landing.primaryCta", { ns: "app" })}
                </Link>
              </div>
            )}
          </div>
        </Container>
      </header>

      <main id="main-content" tabIndex={-1} className={styles.main}>
        {children}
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
