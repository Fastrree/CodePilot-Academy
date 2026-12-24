import { useTranslation } from "react-i18next";
import { useDocumentTitle } from "../app/useDocumentTitle";
import { useAuth } from "../auth/AuthProvider";
import { Badge, Container, Grid, Heading, Inline, Stack, Text } from "../components";
import { Link } from "../router";
import styles from "./LandingPage.module.css";

const featureKeys = ["path", "practice", "bilingual"] as const;
const previewKeys = ["pathPreviewPoint1", "pathPreviewPoint2", "pathPreviewPoint3"] as const;

export function LandingPage() {
  const { t } = useTranslation();
  const { status } = useAuth();
  useDocumentTitle();

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="landing-title">
        <Container size="xl">
          <div className={styles.heroGrid}>
            <Stack gap="5" align="start">
              <Badge tone="info">{t("landing.eyebrow", { ns: "app" })}</Badge>
              <Heading level={1} size="4xl" id="landing-title">
                {t("landing.title", { ns: "app" })}
              </Heading>
              <Text size="lg" tone="secondary" className={styles.lead}>
                {t("landing.description", { ns: "app" })}
              </Text>
              <Inline gap="3" wrap>
                {status === "authenticated" ? (
                  <Link to="/app" className={styles.primaryCta}>
                    {t("landing.continueCta", { ns: "app" })}
                  </Link>
                ) : (
                  <>
                    <Link to="/register" className={styles.primaryCta}>
                      {t("landing.primaryCta", { ns: "app" })}
                    </Link>
                    <Link to="/login" className={styles.secondaryCta}>
                      {t("landing.secondaryCta", { ns: "app" })}
                    </Link>
                  </>
                )}
              </Inline>
            </Stack>

            <aside className={styles.previewCard} aria-labelledby="landing-preview-title">
              <Stack gap="4">
                <Heading level={2} size="lg" id="landing-preview-title">
                  {t("landing.pathPreviewTitle", { ns: "app" })}
                </Heading>
                <Text tone="secondary">{t("landing.pathPreviewBody", { ns: "app" })}</Text>
                <ol className={styles.previewList}>
                  {previewKeys.map((key, index) => (
                    <li key={key} className={styles.previewItem}>
                      <span className={styles.previewNumber} aria-hidden="true">
                        {index + 1}
                      </span>
                      <span>{t(`landing.${key}`, { ns: "app" })}</span>
                    </li>
                  ))}
                </ol>
              </Stack>
            </aside>
          </div>
        </Container>
      </section>

      <section className={styles.features} aria-labelledby="landing-features-title">
        <Container size="xl">
          <Stack gap="6">
            <Heading level={2} size="2xl" id="landing-features-title">
              {t("landing.featuresTitle", { ns: "app" })}
            </Heading>
            <Grid columns="auto" minColumnWidth="16rem" gap="5">
              {featureKeys.map((key) => (
                <article key={key} className={styles.featureCard}>
                  <Stack gap="2">
                    <Heading level={3} size="md">
                      {t(`landing.features.${key}.title`, { ns: "app" })}
                    </Heading>
                    <Text tone="secondary">{t(`landing.features.${key}.body`, { ns: "app" })}</Text>
                  </Stack>
                </article>
              ))}
            </Grid>
          </Stack>
        </Container>
      </section>
    </div>
  );
}
