import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { brand } from "../../brand";
import { Container, Heading, Stack, Text } from "../../components";
import { BrandMark } from "../../layouts/PublicLayout";
import { CheckIcon } from "../landing/icons";
import styles from "./Auth.module.css";

export interface AuthCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

const showcasePoints = ["point1", "point2", "point3"] as const;

/**
 * Shared split-screen shell for the authentication screens: the form on the
 * left, a dark "cockpit" brand panel on the right. The panel is decorative
 * context (no form controls, no duplicate heading) and stacks below the form
 * on narrow viewports.
 */
export function AuthCard({ title, subtitle, children }: AuthCardProps) {
  const { t } = useTranslation("auth");

  return (
    <Container size="xl" className={styles.wrap}>
      <div className={styles.shell}>
        <section className={styles.card} aria-labelledby="auth-title">
          <Stack gap="5">
            <Stack gap="2">
              <Heading level={1} size="2xl" id="auth-title">
                {title}
              </Heading>
              {subtitle ? <Text tone="secondary">{subtitle}</Text> : null}
            </Stack>
            {children}
          </Stack>
        </section>

        <aside className={styles.showcase} aria-labelledby="auth-showcase-title">
          <span className={styles.showcaseGrid} aria-hidden="true" />
          <span className={styles.showcaseOrbit} aria-hidden="true" />

          <div className={styles.showcaseTop}>
            <span className={styles.showcaseBrand}>
              <BrandMark />
              <span>{brand.name}</span>
            </span>
            <span className={styles.showcaseEyebrow}>{t("showcase.eyebrow")}</span>
          </div>

          <div className={styles.showcaseBody}>
            <p className={styles.showcaseTitle} id="auth-showcase-title">
              {t("showcase.title")}
            </p>
            <p className={styles.showcaseText}>{t("showcase.body")}</p>

            <ul className={styles.showcaseList}>
              {showcasePoints.map((key) => (
                <li key={key}>
                  <span className={styles.showcaseCheck} aria-hidden="true">
                    <CheckIcon width="13" height="13" />
                  </span>
                  <span>{t(`showcase.${key}`)}</span>
                </li>
              ))}
            </ul>

            <div className={styles.showcaseSnippet} aria-hidden="true">
              <span className={styles.snippetLine}>
                <span className={styles.tokKeyword}>string</span> pilot ={" "}
                <span className={styles.tokString}>&quot;Ada&quot;</span>;
              </span>
              <span className={styles.snippetLine}>
                <span className={styles.tokKeyword}>int</span> waypoints ={" "}
                <span className={styles.tokNumber}>2</span>;
              </span>
              <span className={styles.snippetLine}>
                Console.<span className={styles.tokFunction}>WriteLine</span>(
                <span className={styles.tokString}>&quot;pilot: ready&quot;</span>);
              </span>
            </div>
          </div>
        </aside>
      </div>
    </Container>
  );
}
