import { useTranslation } from "react-i18next";
import { PageBreadcrumb } from "../app/PageBreadcrumb";
import { useDocumentTitle } from "../app/useDocumentTitle";
import { Alert, Badge, Button, Heading, Progress, Skeleton, Spinner, Stack, Text } from "../components";
import { useCurriculum } from "../learning/useCurriculum";
import { Link } from "../router";
import styles from "./CurriculumPage.module.css";

export function CurriculumPage() {
  const { t } = useTranslation(["learning", "common"]);
  const { state, reload } = useCurriculum();
  useDocumentTitle(t("curriculum.title"));

  const breadcrumb = (
    <PageBreadcrumb
      items={[
        { label: t("curriculum.breadcrumbHome"), to: "/app" },
        { label: t("curriculum.breadcrumbCurrent") },
      ]}
    />
  );

  if (state.status === "loading") {
    return (
      <Stack gap="5">
        {breadcrumb}
        <div role="status">
          <Spinner label={t("curriculum.loading")} />
        </div>
        <div aria-hidden="true">
          <Stack gap="4">
            <Skeleton variant="text" lines={2} />
            <Skeleton variant="rect" height="6rem" />
            <Skeleton variant="rect" height="8rem" />
          </Stack>
        </div>
      </Stack>
    );
  }

  if (state.status === "error") {
    return (
      <Stack gap="5">
        {breadcrumb}
        <Alert variant="danger" title={t("curriculum.loadErrorTitle")}>
          <Stack gap="3">
            <Text size="sm">{t("curriculum.loadErrorBody")}</Text>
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

  const { course, modules, progress } = state.data;

  return (
    <Stack gap="8">
      <div className={styles.pageHead}>
        {breadcrumb}
        <Stack gap="3">
          <p className={styles.eyebrow}>{t("curriculum.deckEyebrow")}</p>
          <Heading level={1} size="2xl">
            {course.title}
          </Heading>
          <Text size="lg" tone="secondary">
            {course.description}
          </Text>
          <div className={styles.metaRow}>
            <Badge tone="primary">{course.level}</Badge>
            <Badge tone="neutral">
              {t("curriculum.estimatedTime", { minutes: course.estimatedMinutes })}
            </Badge>
          </div>
        </Stack>
      </div>

      <section className={styles.progressCard} aria-labelledby="curriculum-progress-title">
        <Stack gap="3">
          <Heading level={2} size="md" id="curriculum-progress-title">
            {t("curriculum.title")}
          </Heading>
          <Progress value={progress.percentComplete} label={t("curriculum.progressLabel")} />
          <Text weight="semibold">
            {t("curriculum.courseProgress", {
              completed: progress.completedLessons,
              total: progress.totalLessons,
            })}
          </Text>
          <Text size="sm" tone="secondary">
            {t("curriculum.subtitle")}
          </Text>
        </Stack>
      </section>

      <div className={styles.modules}>
        {modules.map((module, moduleIndex) => {
          const publishedCount = module.lessons.filter((lesson) => lesson.status === "published").length;
          const upcomingCount = module.lessons.length - publishedCount;
          return (
            <section
              key={module.slug}
              className={styles.module}
              aria-labelledby={`module-${module.slug}-title`}
            >
              <Stack gap="4">
                <Stack gap="2">
                  <span className={styles.moduleTag}>
                    {t("curriculum.moduleLabel", { number: moduleIndex + 1 })}
                  </span>
                  <Heading level={2} size="xl" id={`module-${module.slug}-title`}>
                    {module.title}
                  </Heading>
                  <Text tone="secondary">{module.description}</Text>
                  <Text size="sm" tone="secondary">
                    {t("curriculum.lessonCount", { published: publishedCount, upcoming: upcomingCount })}
                  </Text>
                </Stack>

                <ul className={styles.lessonList}>
                  {module.lessons.map((lesson) => {
                    const isPublished = lesson.status === "published";
                    const isCurrent = isPublished && progress.lastLessonSlug === lesson.slug && !lesson.completed;
                    const ctaLabel = lesson.completed
                      ? t("curriculum.reviewLesson")
                      : isCurrent
                        ? t("curriculum.continueLesson")
                        : t("curriculum.startLesson");

                    return (
                      <li key={lesson.slug}>
                        <article className={styles.lessonCard}>
                          <Stack gap="3">
                            <div className={styles.lessonHeader}>
                              <Heading level={3} size="lg">
                                {isPublished ? (
                                  <Link to={`/app/learn/${lesson.slug}`} className={styles.lessonTitleLink}>
                                    {lesson.title}
                                  </Link>
                                ) : (
                                  lesson.title
                                )}
                              </Heading>
                              <Badge
                                tone={
                                  !isPublished
                                    ? "warning"
                                    : lesson.completed
                                      ? "success"
                                      : isCurrent
                                        ? "info"
                                        : "neutral"
                                }
                              >
                                {!isPublished
                                  ? t("status.comingSoon", { ns: "common" })
                                  : lesson.completed
                                    ? t("status.completed", { ns: "common" })
                                    : isCurrent
                                      ? t("status.inProgress", { ns: "common" })
                                      : t("status.notStarted", { ns: "common" })}
                              </Badge>
                            </div>
                            <Text tone="secondary">{lesson.summary}</Text>
                            <Text size="sm" tone="secondary">
                              {t("curriculum.estimatedTime", { minutes: lesson.estimatedMinutes })}
                            </Text>
                            {lesson.objectives.length > 0 ? (
                              <div>
                                <Text size="sm" weight="semibold">
                                  {t("curriculum.objectivesLabel")}
                                </Text>
                                <ul className={styles.objectives}>
                                  {lesson.objectives.map((objective) => (
                                    <li key={objective}>{objective}</li>
                                  ))}
                                </ul>
                              </div>
                            ) : null}
                            {isPublished ? (
                              <div>
                                <Link to={`/app/learn/${lesson.slug}`} className={styles.lessonLink}>
                                  {ctaLabel}
                                </Link>
                              </div>
                            ) : (
                              <Text size="sm" tone="secondary">
                                {t("curriculum.comingSoonNote")}
                              </Text>
                            )}
                          </Stack>
                        </article>
                      </li>
                    );
                  })}
                </ul>
              </Stack>
            </section>
          );
        })}
      </div>
    </Stack>
  );
}
