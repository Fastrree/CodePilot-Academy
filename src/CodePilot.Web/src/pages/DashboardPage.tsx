import { useTranslation } from "react-i18next";
import { useDocumentTitle } from "../app/useDocumentTitle";
import { useAuth } from "../auth/AuthProvider";
import { Alert, Badge, Button, EmptyState, Heading, Progress, Skeleton, Spinner, Stack, Text } from "../components";
import { useCurriculum } from "../learning/useCurriculum";
import { Link } from "../router";
import styles from "./DashboardPage.module.css";

export function DashboardPage() {
  const { t } = useTranslation(["app", "common"]);
  const { user } = useAuth();
  const { state, reload } = useCurriculum();
  useDocumentTitle(t("dashboard.title"));

  const heading = (
    <Stack gap="2">
      <p className={styles.eyebrow}>{t("dashboard.deckEyebrow")}</p>
      <Heading level={1} size="2xl">
        {t("dashboard.greeting", { name: user?.displayName ?? "" })}
      </Heading>
      <Text tone="secondary">{t("dashboard.subtitle")}</Text>
    </Stack>
  );

  if (state.status === "loading") {
    return (
      <Stack gap="6">
        {heading}
        <div role="status">
          <Spinner label={t("dashboard.loading")} />
        </div>
        <div className={styles.loadingGrid} aria-hidden="true">
          <Skeleton variant="rect" height="12rem" />
          <Skeleton variant="rect" height="12rem" />
        </div>
      </Stack>
    );
  }

  if (state.status === "error") {
    return (
      <Stack gap="6">
        {heading}
        <Alert variant="danger" title={t("dashboard.loadErrorTitle")}>
          <Stack gap="3">
            <Text size="sm">{t("dashboard.loadErrorBody")}</Text>
            <div>
              <Button variant="secondary" onClick={reload}>
                {t("actions.retry", { ns: "common" })}
              </Button>
            </div>
          </Stack>
        </Alert>
      </Stack>
    );
  }

  const { data } = state;
  const lessons = data.modules.flatMap((module) => module.lessons);
  const published = lessons.filter((lesson) => lesson.status === "published");
  const progress = data.progress;
  const allComplete = progress.totalLessons > 0 && progress.completedLessons >= progress.totalLessons;
  const notStarted = progress.completedLessons === 0 && !progress.lastLessonSlug;
  const continueSlug = progress.continueLessonSlug ?? progress.lastLessonSlug ?? published[0]?.slug ?? null;
  const continueLesson = published.find((lesson) => lesson.slug === continueSlug) ?? null;

  return (
    <Stack gap="8">
      {heading}

      <div className={styles.grid}>
        <Stack gap="6">
          <section
            className={`${styles.card} ${styles.continueCard}`}
            aria-labelledby="dashboard-continue-title"
          >
            <Stack gap="4">
              <Heading level={2} size="lg" id="dashboard-continue-title">
                {t("dashboard.continueTitle")}
              </Heading>

              {allComplete ? (
                <Alert variant="success" title={t("dashboard.allCompleteTitle")}>
                  {t("dashboard.allCompleteBody")}
                </Alert>
              ) : continueLesson ? (
                <Stack gap="3">
                  <Stack gap="1">
                    <Text size="sm" tone="secondary" weight="semibold">
                      {data.course.title}
                    </Text>
                    <Heading level={3} size="xl">
                      {continueLesson.title}
                    </Heading>
                  </Stack>
                  <Text tone="secondary">{continueLesson.summary}</Text>
                  <Text size="sm" tone="secondary">
                    {t("curriculum.estimatedTime", { ns: "learning", minutes: continueLesson.estimatedMinutes })}
                  </Text>
                  <div>
                    <Link to={`/app/learn/${continueLesson.slug}`} className={styles.primaryLink}>
                      {notStarted ? t("dashboard.startFirst") : t("dashboard.continueLesson")}
                    </Link>
                  </div>
                </Stack>
              ) : (
                <EmptyState
                  title={t("dashboard.continueEmptyTitle")}
                  description={t("dashboard.continueEmptyBody")}
                  action={
                    <Link to="/app/learn" className={styles.primaryLink}>
                      {t("dashboard.startFirst")}
                    </Link>
                  }
                />
              )}
            </Stack>
          </section>

          <section className={styles.card} aria-labelledby="dashboard-path-title">
            <Stack gap="4">
              <Heading level={2} size="lg" id="dashboard-path-title">
                {t("dashboard.pathTitle")}
              </Heading>
              <ul className={styles.pathList}>
                {data.modules.map((module) => (
                  <li key={module.slug}>
                    <Text weight="semibold">{module.title}</Text>
                    <ul className={styles.pathLessons}>
                      {module.lessons.map((lesson) => (
                        <li key={lesson.slug} className={styles.pathLesson}>
                          <span>{lesson.title}</span>
                          <Badge
                            tone={
                              lesson.status === "coming-soon"
                                ? "warning"
                                : lesson.completed
                                  ? "success"
                                  : "neutral"
                            }
                          >
                            {lesson.status === "coming-soon"
                              ? t("status.comingSoon", { ns: "common" })
                              : lesson.completed
                                ? t("status.completed", { ns: "common" })
                                : t("status.notStarted", { ns: "common" })}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
              <div>
                <Link to="/app/learn" className={styles.secondaryLink}>
                  {t("dashboard.viewPath")}
                </Link>
              </div>
            </Stack>
          </section>
        </Stack>

        <Stack gap="6">
          <section className={styles.card} aria-labelledby="dashboard-progress-title">
            <Stack gap="4">
              <Heading level={2} size="lg" id="dashboard-progress-title">
                {t("dashboard.progressTitle")}
              </Heading>
              <div className={styles.progressTop}>
                <span className={styles.percentValue} aria-hidden="true">
                  {progress.percentComplete}%
                </span>
                <Progress
                  value={progress.percentComplete}
                  label={t("dashboard.progressLabel")}
                  className={styles.progressBar}
                />
              </div>
              <Text weight="semibold">
                {t("dashboard.progressSummary", {
                  completed: progress.completedLessons,
                  total: progress.totalLessons,
                })}
              </Text>
              <dl className={styles.stats}>
                <div className={styles.stat}>
                  <dt>{t("dashboard.minutesLabel")}</dt>
                  <dd>{t("dashboard.minutesValue", { minutes: data.course.estimatedMinutes })}</dd>
                </div>
                <div className={styles.stat}>
                  <dt>{t("curriculum.progressLabel", { ns: "learning" })}</dt>
                  <dd>{progress.percentComplete}%</dd>
                </div>
              </dl>
              {continueLesson ? (
                <div className={styles.nextUp}>
                  <Text size="sm" tone="secondary" weight="semibold">
                    {t("dashboard.nextUp")}
                  </Text>
                  <Text weight="semibold">{continueLesson.title}</Text>
                </div>
              ) : null}
            </Stack>
          </section>
        </Stack>
      </div>
    </Stack>
  );
}
