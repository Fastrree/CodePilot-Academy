import { Fragment, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useDocumentTitle } from "../app/useDocumentTitle";
import { useAuth } from "../auth/AuthProvider";
import { Container, Heading, Text } from "../components";
import { Link } from "../router";
import {
  LanguageVisual,
  PathVisual,
  PracticeVisual,
  ProgressVisual,
} from "./landing/BentoVisuals";
import { HeroCompass } from "./landing/HeroCompass";
import { HeroDeck } from "./landing/HeroDeck";
import { StepsShowcase } from "./landing/StepsShowcase";
import {
  ArrowDownIcon,
  ArrowRightIcon,
  BilingualIcon,
  PracticeIcon,
  ProgressIcon,
  RouteIcon,
} from "./landing/icons";
import styles from "./LandingPage.module.css";

const featureKeys = ["path", "progress", "practice", "bilingual"] as const;
type FeatureKey = (typeof featureKeys)[number];

const featureVisuals = {
  path: {
    icon: RouteIcon,
    Visual: PathVisual,
  },
  progress: {
    icon: ProgressIcon,
    Visual: ProgressVisual,
  },
  practice: {
    icon: PracticeIcon,
    Visual: PracticeVisual,
  },
  bilingual: {
    icon: BilingualIcon,
    Visual: LanguageVisual,
  },
} as const;

const factKeys = ["path", "language", "feedback"] as const;
const tokenKeys = [
  "variables",
  "dataTypes",
  "operators",
  "expressions",
  "conditionals",
  "loops",
  "console",
  "foundations",
  "languages",
] as const;

export function LandingPage() {
  const { t } = useTranslation();
  const { status } = useAuth();
  const motionRoot = useRef<HTMLDivElement>(null);
  useDocumentTitle();

  // GSAP choreography is progressive enhancement: skipped for reduced motion
  // or unavailable matchMedia, and every element stays visible without it.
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
              y: 24,
              opacity: 0,
              duration: 0.75,
              ease: "power3.out",
              stagger: 0.085,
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
                  { y: 24, opacity: 0 },
                  {
                    y: 0,
                    opacity: 1,
                    duration: 0.65,
                    ease: "power2.out",
                    stagger: 0.07,
                    overwrite: true,
                    clearProps: "transform,opacity",
                  },
                );
              },
            });
          }

          // Scroll-linked depth on the dark manifesto band: decorative orbit
          // drifts while the headline eases upward. Decorative only — the text
          // is fully readable without the effect.
          const band = root.querySelector<HTMLElement>("[data-band]");
          if (band) {
            const title = band.querySelector<HTMLElement>("[data-band-title]");
            const orbit = band.querySelector<HTMLElement>("[data-band-orbit]");
            if (title) {
              gsap.fromTo(
                title,
                { yPercent: 10 },
                {
                  yPercent: -8,
                  ease: "none",
                  scrollTrigger: {
                    trigger: band,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: 0.6,
                  },
                },
              );
            }
            if (orbit) {
              gsap.fromTo(
                orbit,
                { rotate: -18 },
                {
                  rotate: 26,
                  ease: "none",
                  scrollTrigger: {
                    trigger: band,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: 0.6,
                  },
                },
              );
            }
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

              <Heading
                level={1}
                size="4xl"
                id="landing-title"
                className={styles.heroTitle}
                data-hero-reveal
              >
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

              <dl
                className={styles.facts}
                aria-label={t("landing.factsLabel", { ns: "app" })}
                data-hero-reveal
              >
                {factKeys.map((key) => (
                  <div key={key} className={styles.fact}>
                    <dt className={styles.factLabel}>
                      {t(`landing.facts.${key}Label`, { ns: "app" })}
                    </dt>
                    <dd className={styles.factValue}>
                      {t(`landing.facts.${key}Value`, { ns: "app" })}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className={styles.heroDeck}>
              <HeroDeck />
            </div>
          </div>

          <div className={styles.heroFoot} data-hero-reveal>
            <a href="#landing-features" className={styles.scrollCue}>
              {t("landing.scrollCue", { ns: "app" })}
              <ArrowDownIcon width="16" height="16" />
            </a>
            <ul className={styles.tokenStrip} aria-hidden="true">
              {tokenKeys.map((key) => (
                <li key={key}>{t(`landing.marquee.${key}`, { ns: "app" })}</li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section
        id="landing-features"
        className={styles.features}
        aria-labelledby="landing-features-title"
      >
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

          <div className={styles.bento}>
            {featureKeys.map((key, index) => {
              const { icon: Icon, Visual } = featureVisuals[key as FeatureKey];
              const wide = index % 2 === 0;
              return (
                <article
                  key={key}
                  className={`${styles.featureCard} ${wide ? styles.cardWide : styles.cardNarrow}`}
                  data-reveal
                >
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
                  <Visual />
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      <section className={styles.band} aria-labelledby="landing-band-title" data-band>
        <div className={styles.bandBackdrop} aria-hidden="true">
          <span className={styles.bandOrbit} data-band-orbit>
            <span className={styles.bandOrbitNode} />
          </span>
          <span className={styles.bandOrbitInner} />
          <span className={styles.bandGrid} />
        </div>
        <Container size="xl" className={styles.bandInner}>
          <p className={styles.bandEyebrow} data-reveal>
            {t("landing.bandEyebrow", { ns: "app" })}
          </p>
          <Heading
            level={2}
            size="4xl"
            id="landing-band-title"
            className={styles.bandTitle}
            data-band-title
          >
            {t("slogan", { ns: "app" })
              .split(" ")
              .map((word, index) => (
                <Fragment key={`${word}-${index}`}>
                  {index > 0 ? " " : null}
                  <span className={styles.bandWord}>{word}</span>
                </Fragment>
              ))}
          </Heading>
          <Text className={styles.bandText} data-reveal>
            {t("tagline", { ns: "app" })}
          </Text>
        </Container>
      </section>

      <StepsShowcase />

      <section className={styles.ctaSection} aria-labelledby="landing-cta-title">
        <Container size="xl">
          <div className={styles.ctaPanel} data-reveal>
            <span className={styles.ctaRings} aria-hidden="true" />
            <span className={styles.ctaHorizon} aria-hidden="true" />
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
