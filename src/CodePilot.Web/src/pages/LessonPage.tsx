import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ApiError } from "../api/client";
import {
  fetchLesson,
  markLessonViewed,
  setLessonCompletion,
  type ContentBlock,
  type LessonDetail,
  type LessonProgress,
} from "../api/learning";
import { PageBreadcrumb } from "../app/PageBreadcrumb";
import { useDocumentTitle } from "../app/useDocumentTitle";
import { Alert, Badge, Button, CodeText, Heading, Skeleton, Spinner, Stack, Text } from "../components";
import { useLocale } from "../i18n";
import { ExerciseCard } from "../learning/ExerciseCard";
import { Link } from "../router";
import styles from "./LessonPage.module.css";

type LessonState =
  | { status: "loading" }
  | { status: "success"; data: LessonDetail }
  | { status: "error"; kind: "notFound" | "other" };

function ScrollableTable({ headers, rows, label }: { headers: string[]; rows: string[][]; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scrollable, setScrollable] = useState(false);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }
    const measure = () => setScrollable(element.scrollWidth > element.clientWidth + 1);
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [headers, rows]);

  return (
    <div
      ref={ref}
      className={styles.tableWrap}
      tabIndex={scrollable ? 0 : undefined}
      role={scrollable ? "region" : undefined}
      aria-label={scrollable ? label : undefined}
    >
      <table className={styles.table}>
        <thead>
          <tr>
            {headers.map((header, index) => (
              <th key={index} scope="col">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BlockView({ block, sectionTitle }: { block: ContentBlock; sectionTitle: string }) {
  const { t } = useTranslation(["learning", "common", "errors"]);

  switch (block.kind) {
    case "paragraph":
      return <Text>{block.text}</Text>;
    case "code":
      return (
        <figure className={styles.codeFigure}>
          {block.caption ? <figcaption className={styles.codeCaption}>{block.caption}</figcaption> : null}
          <CodeText block label={t("lesson.codeExample")}>
            {block.code ?? ""}
          </CodeText>
        </figure>
      );
    case "list":
      return (
        <ul className={styles.blockList}>
          {(block.items ?? []).map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      );
    case "callout": {
      const tone = block.tone === "tip" ? styles.calloutTip : block.tone === "warning" ? styles.calloutWarning : styles.calloutNote;
      return (
        <aside className={`${styles.callout} ${tone}`}>
          <Text weight="semibold">{block.title}</Text>
          <Text size="sm">{block.text}</Text>
        </aside>
      );
    }
    case "table":
      return <ScrollableTable headers={block.headers ?? []} rows={block.rows ?? []} label={sectionTitle} />;
    default:
      return null;
  }
}

export function LessonPage({ slug }: { slug: string }) {
  const { t } = useTranslation(["learning", "common", "errors"]);
  const { locale } = useLocale();

  const [state, setState] = useState<LessonState>({ status: "loading" });
  const [progress, setProgress] = useState<LessonProgress | null>(null);
  const [completing, setCompleting] = useState(false);
  const [completionError, setCompletionError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const requestId = useRef(0);
  const viewedSlug = useRef<string | null>(null);

  useDocumentTitle(state.status === "success" ? state.data.title : t("curriculum.title"));

  useEffect(() => {
    const id = requestId.current + 1;
    requestId.current = id;
    const controller = new AbortController();
    setState({ status: "loading" });
    setProgress(null);
    setCompletionError(null);

    fetchLesson(slug, locale, controller.signal)
      .then((data) => {
        if (requestId.current !== id) {
          return;
        }
        setState({ status: "success", data });
        setProgress(data.progress);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        if (requestId.current !== id) {
          return;
        }
        setState({
          status: "error",
          kind: error instanceof ApiError && error.kind === "notFound" ? "notFound" : "other",
        });
      });

    return () => controller.abort();
  }, [locale, reloadToken, slug]);

  const loadedSlug = state.status === "success" ? state.data.slug : null;

  useEffect(() => {
    if (!loadedSlug || viewedSlug.current === loadedSlug) {
      return;
    }
    viewedSlug.current = loadedSlug;
    // Recording "last viewed" must not block reading the lesson.
    void markLessonViewed(loadedSlug, locale).catch(() => {});
  }, [loadedSlug, locale]);

  const handleComplete = async () => {
    if (!loadedSlug || completing) {
      return;
    }
    setCompleting(true);
    setCompletionError(null);
    try {
      const updated = await setLessonCompletion(loadedSlug, true, locale);
      setProgress(updated);
    } catch (caught) {
      if (caught instanceof ApiError && caught.kind === "network") {
        setCompletionError(t("network.unreachable", { ns: "errors" }));
      } else {
        setCompletionError(t("lesson.completionError"));
      }
    } finally {
      setCompleting(false);
    }
  };

  const breadcrumb = (
    <PageBreadcrumb
      items={[
        { label: t("lesson.breadcrumbHome"), to: "/app" },
        { label: t("lesson.breadcrumbPath"), to: "/app/learn" },
        {
          label:
            state.status === "success"
              ? state.data.title
              : state.status === "error" && state.kind === "notFound"
                ? t("lesson.notFoundTitle")
                : t("curriculum.title"),
        },
      ]}
    />
  );

  if (state.status === "loading") {
    return (
      <Stack gap="5">
        {breadcrumb}
        <div role="status">
          <Spinner label={t("lesson.loading")} />
        </div>
        <div aria-hidden="true">
          <Stack gap="4">
            <Skeleton variant="text" lines={2} />
            <Skeleton variant="rect" height="8rem" />
            <Skeleton variant="rect" height="10rem" />
          </Stack>
        </div>
      </Stack>
    );
  }

  if (state.status === "error") {
    return (
      <Stack gap="5">
        {breadcrumb}
        {state.kind === "notFound" ? (
          <Alert variant="danger" title={t("lesson.notFoundTitle")}>
            <Stack gap="3">
              <Text size="sm">{t("lesson.notFoundBody")}</Text>
              <div>
                <Link to="/app/learn" className={styles.secondaryLink}>
                  {t("lesson.backToPath")}
                </Link>
              </div>
            </Stack>
          </Alert>
        ) : (
          <Alert variant="danger" title={t("lesson.loadErrorTitle")}>
            <Stack gap="3">
              <Text size="sm">{t("lesson.loadErrorBody")}</Text>
              <div>
                <Button variant="secondary" onClick={() => setReloadToken((value) => value + 1)}>
                  {t("actions.retry", { ns: "common" })}
                </Button>
              </div>
            </Stack>
          </Alert>
        )}
      </Stack>
    );
  }

  const lesson = state.data;
  const currentProgress = progress ?? lesson.progress;

  return (
    <Stack gap="8">
      <div>
        {breadcrumb}
        <Stack gap="3">
          <Text size="sm" tone="secondary" weight="semibold">
            {lesson.moduleTitle}
          </Text>
          <Heading level={1} size="2xl">
            {lesson.title}
          </Heading>
          <Text size="lg" tone="secondary">
            {lesson.summary}
          </Text>
          <div className={styles.metaRow}>
            <Badge tone="neutral">{t("lesson.estimatedTime", { minutes: lesson.estimatedMinutes })}</Badge>
            {currentProgress.completed ? (
              <Badge tone="success">{t("status.completed", { ns: "common" })}</Badge>
            ) : (
              <Badge tone="info">{t("status.inProgress", { ns: "common" })}</Badge>
            )}
          </div>
        </Stack>
      </div>

      <div className={styles.layout}>
        <div className={styles.content}>
          {lesson.sections.map((section) => (
            <section
              key={section.id}
              className={styles.section}
              aria-labelledby={`lesson-section-${section.id}`}
            >
              <Stack gap="4">
                <Heading level={2} size="lg" id={`lesson-section-${section.id}`}>
                  {section.title}
                </Heading>
                {section.blocks.map((block, index) => (
                  <BlockView key={index} block={block} sectionTitle={section.title} />
                ))}
              </Stack>
            </section>
          ))}

          <section className={styles.section} aria-labelledby="lesson-mistakes-title">
            <Stack gap="4">
              <Heading level={2} size="lg" id="lesson-mistakes-title">
                {t("lesson.commonMistakesTitle")}
              </Heading>
              <div className={styles.mistakeList}>
                {lesson.commonMistakes.map((mistake, index) => (
                  <article key={index} className={styles.mistakeCard}>
                    <Stack gap="2">
                      <Heading level={3} size="md">
                        {mistake.mistake}
                      </Heading>
                      <dl className={styles.mistakeDl}>
                        <dt>{t("lesson.whyLabel")}</dt>
                        <dd>{mistake.why}</dd>
                        <dt>{t("lesson.fixLabel")}</dt>
                        <dd>{mistake.fix}</dd>
                      </dl>
                    </Stack>
                  </article>
                ))}
              </div>
            </Stack>
          </section>

          <section className={styles.section} aria-labelledby="lesson-exercises-title">
            <Stack gap="4">
              <Heading level={2} size="lg" id="lesson-exercises-title">
                {t("lesson.exercisesTitle")}
              </Heading>
              <Alert variant="info">{t("lesson.exercisesIntro")}</Alert>
              <div className={styles.exerciseList}>
                {lesson.exercises.map((exercise) => (
                  <ExerciseCard key={exercise.id} lessonSlug={lesson.slug} exercise={exercise} locale={locale} />
                ))}
              </div>
            </Stack>
          </section>
        </div>

        <aside className={styles.aside}>
          <section className={styles.asideCard} aria-labelledby="lesson-objectives-title">
            <Stack gap="3">
              <Heading level={2} size="md" id="lesson-objectives-title">
                {t("lesson.objectivesTitle")}
              </Heading>
              <ul className={styles.objectiveList}>
                {lesson.objectives.map((objective) => (
                  <li key={objective}>{objective}</li>
                ))}
              </ul>
            </Stack>
          </section>

          <section className={styles.asideCard} aria-labelledby="lesson-complete-title">
            <Stack gap="3">
              <Heading level={2} size="md" id="lesson-complete-title">
                {currentProgress.completed ? t("lesson.completedTitle") : t("lesson.completeTitle")}
              </Heading>
              {currentProgress.completed ? (
                <Alert variant="success" title={t("lesson.completedTitle")}>
                  {t("lesson.completedBody")}
                </Alert>
              ) : (
                <>
                  <Text size="sm" tone="secondary">
                    {t("lesson.completeBody")}
                  </Text>
                  {completionError ? <Alert variant="danger">{completionError}</Alert> : null}
                  <Button onClick={() => void handleComplete()} loading={completing} fullWidth>
                    {completing ? t("lesson.markingComplete") : t("lesson.markComplete")}
                  </Button>
                </>
              )}
            </Stack>
          </section>

          <section className={styles.asideCard} aria-labelledby="lesson-next-title">
            <Stack gap="3">
              <Heading level={2} size="md" id="lesson-next-title">
                {lesson.nextLesson ? t("lesson.nextLessonTitle") : t("lesson.breadcrumbPath")}
              </Heading>
              {lesson.nextLesson ? (
                <>
                  <Text weight="semibold">{lesson.nextLesson.title}</Text>
                  <Link to={`/app/learn/${lesson.nextLesson.slug}`} className={styles.primaryLink}>
                    {t("lesson.nextLessonCta")}
                  </Link>
                </>
              ) : (
                <Text size="sm" tone="secondary">
                  {t("lesson.moreComingSoon")}
                </Text>
              )}
              <Link to="/app/learn" className={styles.secondaryLink}>
                {t("lesson.backToPath")}
              </Link>
            </Stack>
          </section>
        </aside>
      </div>
    </Stack>
  );
}
