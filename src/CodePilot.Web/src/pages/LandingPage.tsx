import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useDocumentTitle } from "../app/useDocumentTitle";
import { useAuth } from "../auth/AuthProvider";
import { Container, Heading, Text } from "../components";
import { Link } from "../router";
import { HeroCompass } from "./landing/HeroCompass";
import {
  ArrowRightIcon,
  BilingualIcon,
  CheckIcon,
  PracticeIcon,
  RouteIcon,
} from "./landing/icons";
import styles from "./LandingPage.module.css";

const featureKeys = ["path", "practice", "bilingual"] as const;
const featureIcons = {
  path: RouteIcon,
  practice: PracticeIcon,
  bilingual: BilingualIcon,
} as const;

const factKeys = ["path", "language", "feedback"] as const;
const stepKeys = ["read", "practice", "check"] as const;
const previewKeys = ["pathPreviewPoint1", "pathPreviewPoint2", "pathPreviewPoint3"] as const;

export function LandingPage() {
  const { t } = useTranslation();
  const { status } = useAuth();
  const motionRoot = useRef<HTMLDivElement>(null);
  useDocumentTitle();

  // GSAP reveal choreography is progressive enhancement: skipped for reduced
  // motion/unavailable matchMedia, and every element stays visible without it.
  useEffect(() => {
    const root = motionRoot.current;
    if (!root) return;
    if (typeof window.matchMedia !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let context: { revert: () => void } | undefined;

    async function animate() {
      try {
        const [{ gsap }, { ScrollTrigger }] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (cancelled || !root) return;
        gsap.registerPlugin(ScrollTrigger);

        context = gsap.context(() => {
          const heroItems = gsap.utils.toArray<HTMLElement>("[data-hero-reveal]");
          if (heroItems.length > 0) {
            gsap.from(heroItems, {
              y: 22,
              opacity: 0,
              duration: 0.7,
              ease: "power3.out",
              stagger: 0.08,
              clearProps: "transform,opacity",
            });
          }

          const revealItems = gsap.utils.toArray<HTMLElement>("[data-reveal]");
          // Elements stay visible until they actually enter the viewport; only
          // then does the entrance play. That keeps content readable if ScrollTrigger
          // never fires (print, find-in-page, interrupted JS) and avoids hiding
          // below-the-fold content before the user scrolls.
          if (revealItems.length > 0) {
            ScrollTrigger.batch(revealItems, {
              start: "top 90%",
              once: true,
              onEnter: (batch) => {
                gsap.fromTo(
                  batch,
                  { y: 22, opacity: 0 },
                  {
                    y: 0,
                    opacity: 1,
                    duration: 0.6,
                    ease: "power2.out",
                    stagger: 0.06,
                    overwrite: true,
                    clearProps: "transform,opacity",
                  },
                );
              },
            });
          }
        }, root);
      } catch {
        // The page is fully readable without motion; ignore load failures.
      }
    }

    void animate();

    return () => {
      cancelled = true;
      context?.revert();
    };
  }, []);

  return (
    <div className={styles.page} ref={motionRoot}>
      <section className={styles.hero} aria-labelledby="landing-title">
        <HeroCompass />
        <Container size="xl" className={styles.heroInner}>
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow} data-hero-reveal>
                <span className={styles.eyebrowDot} aria-hidden="true" />
                {t("landing.eyebrow", { ns: "app" })}
              </p>

              <Heading level={1} size="4xl" id="landing-title" className={styles.heroTitle} data-hero-reveal>
                {t("landing.title", { ns: "app" })}
              </Heading>

              <Text size="lg" className={styles.heroLead} data-hero-reveal>
                {t("landing.description", { ns: "app" })}
              </Text>

              <div className={styles.heroActions} data-hero-reveal>
                {status === "authenticated" ? (
                  <Link to="/app" className={styles.ctaPrimary}>
                    {t("landing.continueCta", { ns: "app" })}
                    <ArrowRightIcon />
                  </Link>
                ) : (
                  <>
                    <Link to="/register" className={styles.ctaPrimary}>
                      {t("landing.primaryCta", { ns: "app" })}
                      <ArrowRightIcon />
                    </Link>
                    <Link to="/login" className={styles.ctaGhost}>
                      {t("landing.secondaryCta", { ns: "app" })}
                    </Link>
                  </>
                )}
              </div>

              <dl className={styles.facts} aria-label={t("landing.factsLabel", { ns: "app" })} data-hero-reveal>
                {factKeys.map((key) => (
                  <div key={key} className={styles.fact}>
                    <dt className={styles.factLabel}>{t(`landing.facts.${key}Label`, { ns: "app" })}</dt>
                    <dd className={styles.factValue}>{t(`landing.facts.${key}Value`, { ns: "app" })}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <aside
              className={styles.flightPlan}
              aria-labelledby="landing-preview-title"
              data-hero-reveal
            >
              <div className={styles.planBar} aria-hidden="true">
                <span className={styles.planDots}>
                  <span />
                  <span />
                  <span />
                </span>
                <span className={styles.planFile}>{t("landing.pathPreviewFile", { ns: "app" })}</span>
                <span className={styles.planTag}>{t("landing.pathPreviewLabel", { ns: "app" })}</span>
              </div>

              <div className={styles.planBody}>
                <Heading level={2} size="lg" id="landing-preview-title" className={styles.planTitle}>
                  {t("landing.pathPreviewTitle", { ns: "app" })}
                </Heading>
                <Text className={styles.planText}>{t("landing.pathPreviewBody", { ns: "app" })}</Text>

                <ol className={styles.previewList}>
                  {previewKeys.map((key, index) => (
                    <li key={key} className={styles.previewItem}>
                      <span className={styles.previewNumber} aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className={styles.previewTitle}>{t(`landing.${key}`, { ns: "app" })}</span>
                      <span
                        className={index < 2 ? styles.previewStatusReady : styles.previewStatusSoon}
                      >
                        {t(index < 2 ? "landing.pathPreviewReady" : "landing.pathPreviewSoon", {
                          ns: "app",
                        })}
                      </span>
                    </li>
                  ))}
                </ol>

                <figure className={styles.snippetFigure}>
                  <figcaption className={styles.snippetLabel}>
                    {t("landing.pathPreviewCodeLabel", { ns: "app" })}
                  </figcaption>
                  <pre className={styles.snippet} aria-hidden="true">
                    <code>
                      <span className={styles.tokKeyword}>string</span> pilot ={" "}
                      <span className={styles.tokString}>&quot;Ada&quot;</span>;
                      {"\n"}
                      <span className={styles.tokKeyword}>int</span> waypoints ={" "}
                      <span className={styles.tokNumber}>2</span>;
                      {"\n"}
                      Console.<span className={styles.tokFunction}>WriteLine</span>(
                      <span className={styles.tokString}>&quot;pilot: ready&quot;</span>);
                    </code>
                  </pre>
                </figure>
              </div>
            </aside>
          </div>
        </Container>
      </section>

      <section className={styles.features} aria-labelledby="landing-features-title">
        <Container size="xl">
          <div className={styles.sectionHeading} data-reveal>
            <p className={styles.sectionEyebrow}>{t("landing.featuresEyebrow", { ns: "app" })}</p>
            <Heading level={2} size="2xl" id="landing-features-title">
              {t("landing.featuresTitle", { ns: "app" })}
            </Heading>
            <Text tone="secondary" className={styles.sectionSubtitle}>
              {t("landing.featuresSubtitle", { ns: "app" })}
            </Text>
          </div>

          <div className={styles.featureGrid}>
            {featureKeys.map((key, index) => {
              const Icon = featureIcons[key];
              return (
                <article key={key} className={styles.featureCard} data-reveal>
                  <div className={styles.featureTop}>
                    <span className={styles.featureIcon} aria-hidden="true">
                      <Icon width="22" height="22" />
                    </span>
                    <span className={styles.featureIndex} aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <Heading level={3} size="md">
                    {t(`landing.features.${key}.title`, { ns: "app" })}
                  </Heading>
                  <Text tone="secondary">{t(`landing.features.${key}.body`, { ns: "app" })}</Text>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      <section className={styles.steps} aria-labelledby="landing-steps-title">
        <Container size="xl">
          <div className={styles.stepsGrid}>
            <div className={styles.stepsIntro} data-reveal>
              <p className={styles.sectionEyebrow}>{t("landing.stepsEyebrow", { ns: "app" })}</p>
              <Heading level={2} size="2xl" id="landing-steps-title">
                {t("landing.stepsTitle", { ns: "app" })}
              </Heading>
              <Text tone="secondary" className={styles.sectionSubtitle}>
                {t("landing.stepsBody", { ns: "app" })}
              </Text>
              <p className={styles.stepsNote}>
                <CheckIcon width="18" height="18" />
                <span>{t("landing.stepsNote", { ns: "app" })}</span>
              </p>
            </div>

            <ol className={styles.stepList}>
              {stepKeys.map((key, index) => (
                <li key={key} className={styles.stepItem} data-reveal>
                  <span className={styles.stepNumber} aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className={styles.stepBody}>
                    <Heading level={3} size="md">
                      {t(`landing.steps.${key}.title`, { ns: "app" })}
                    </Heading>
                    <Text tone="secondary">{t(`landing.steps.${key}.body`, { ns: "app" })}</Text>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      <section className={styles.ctaSection} aria-labelledby="landing-cta-title">
        <Container size="xl">
          <div className={styles.ctaPanel} data-reveal>
            <span className={styles.ctaRings} aria-hidden="true" />
            <p className={styles.ctaEyebrow}>{t("landing.ctaEyebrow", { ns: "app" })}</p>
            <Heading level={2} size="2xl" id="landing-cta-title" className={styles.ctaTitle}>
              {t("landing.ctaTitle", { ns: "app" })}
            </Heading>
            <Text className={styles.ctaText}>{t("landing.ctaBody", { ns: "app" })}</Text>
            <div className={styles.ctaActions}>
              {status === "authenticated" ? (
                <Link to="/app" className={styles.ctaPrimary}>
                  {t("shell.dashboard", { ns: "common" })}
                  <ArrowRightIcon />
                </Link>
              ) : (
                <>
                  <Link to="/register" className={styles.ctaPrimary}>
                    {t("landing.primaryCta", { ns: "app" })}
                    <ArrowRightIcon />
                  </Link>
                  <Link to="/login" className={styles.ctaGhost}>
                    {t("landing.secondaryCta", { ns: "app" })}
                  </Link>
                </>
              )}
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
