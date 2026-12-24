import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PageBreadcrumb } from "../app/PageBreadcrumb";
import { useDocumentTitle } from "../app/useDocumentTitle";
import { useAuth } from "../auth/AuthProvider";
import { Alert, Badge, Button, Heading, Progress, Spinner, Stack, Text } from "../components";
import { LOCALES } from "../i18n";
import { useCurriculum } from "../learning/useCurriculum";
import { Link, useNavigate } from "../router";
import styles from "./ProfilePage.module.css";

export function ProfilePage() {
  const { t } = useTranslation(["app", "common"]);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { state } = useCurriculum();
  const [signingOut, setSigningOut] = useState(false);
  useDocumentTitle(t("profile.title"));

  const preferredLanguage =
    LOCALES.find((locale) => locale.code === user?.preferredLanguage)?.endonym ?? user?.preferredLanguage ?? "";

  const handleSignOut = async () => {
    if (signingOut) {
      return;
    }
    setSigningOut(true);
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <Stack gap="8">
      <div>
        <PageBreadcrumb
          items={[{ label: t("shell.dashboard", { ns: "common" }), to: "/app" }, { label: t("profile.title") }]}
        />
        <Stack gap="2">
          <Heading level={1} size="2xl">
            {t("profile.title")}
          </Heading>
          <Text tone="secondary">{t("profile.subtitle")}</Text>
        </Stack>
      </div>

      <div className={styles.grid}>
        <section className={styles.card} aria-labelledby="profile-account-title">
          <Stack gap="5">
            <Heading level={2} size="lg" id="profile-account-title">
              {t("profile.accountTitle")}
            </Heading>
            <dl className={styles.details}>
              <div className={styles.detailRow}>
                <dt>{t("profile.displayName")}</dt>
                <dd>{user?.displayName}</dd>
              </div>
              <div className={styles.detailRow}>
                <dt>{t("profile.email")}</dt>
                <dd>{user?.email}</dd>
              </div>
              <div className={styles.detailRow}>
                <dt>{t("profile.preferredLanguage")}</dt>
                <dd>{preferredLanguage}</dd>
              </div>
              <div className={styles.detailRow}>
                <dt>{t("profile.roles")}</dt>
                <dd className={styles.roleList}>
                  {(user?.roles ?? []).map((role) => (
                    <Badge key={role} tone="primary">
                      {t(`roles.${role}`, { ns: "common", defaultValue: role })}
                    </Badge>
                  ))}
                </dd>
              </div>
            </dl>

            <Stack gap="2">
              <Button variant="secondary" onClick={() => void handleSignOut()} loading={signingOut}>
                {t("profile.signOut")}
              </Button>
              <Text size="sm" tone="secondary">
                {t("profile.signOutHint")}
              </Text>
            </Stack>
          </Stack>
        </section>

        <section className={styles.card} aria-labelledby="profile-learning-title">
          <Stack gap="4">
            <Heading level={2} size="lg" id="profile-learning-title">
              {t("profile.learningTitle")}
            </Heading>
            {state.status === "loading" ? (
              <div role="status">
                <Spinner label={t("profile.loading")} />
              </div>
            ) : state.status === "error" ? (
              <Alert variant="danger">{t("dashboard.loadErrorBody")}</Alert>
            ) : (
              <>
                <Progress
                  value={state.data.progress.percentComplete}
                  label={t("dashboard.progressLabel")}
                />
                <Text weight="semibold">
                  {t("profile.learningSummary", {
                    completed: state.data.progress.completedLessons,
                    total: state.data.progress.totalLessons,
                    percent: state.data.progress.percentComplete,
                  })}
                </Text>
                <div>
                  <Link to="/app/learn" className={styles.secondaryLink}>
                    {t("dashboard.viewPath")}
                  </Link>
                </div>
              </>
            )}
          </Stack>
        </section>
      </div>
    </Stack>
  );
}
