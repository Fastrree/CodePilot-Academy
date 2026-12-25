import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { Container, Heading, Text } from "../../components";
import { CheckIcon } from "./icons";
import styles from "./StepsShowcase.module.css";

const stepKeys = ["read", "practice", "check"] as const;

/**
 * "How a lesson works" section.
 *
 * The step list drives a sticky console vignette on desktop through an
 * IntersectionObserver (progressive enhancement: without it the first step is
 * simply shown). All step copy is visible in the DOM regardless of scroll state.
 */
export function StepsShowcase() {
  const { t } = useTranslation("app");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);
  const activeKey = stepKeys[active] ?? stepKeys[0];

  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof IntersectionObserver === "undefined") return;
    const nodes = Array.from(list.querySelectorAll<HTMLElement>("[data-step-index]"));
    if (nodes.length === 0) return;

    let observer: IntersectionObserver | undefined;
    const observe = () => {
      observer?.disconnect();
      // Pin activation to a 1px scan line just above the viewport centre using
      // pixels: percentage root margins resolve against the root's width in
      // Chromium, and a tall band can overlap two steps at once. With a line,
      // at most one step intersects at a time.
      const height = window.innerHeight || 800;
      const top = Math.round(height * 0.45);
      const bottom = Math.max(0, height - top - 1);
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const index = Number((entry.target as HTMLElement).dataset.stepIndex);
            if (Number.isInteger(index)) {
              setActive(index);
            }
          }
        },
        { rootMargin: `-${top}px 0px -${bottom}px 0px`, threshold: 0 },
      );
      nodes.forEach((node) => observer?.observe(node));
    };

    observe();
    window.addEventListener("resize", observe);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", observe);
    };
  }, []);

  const fill = active / (stepKeys.length - 1);

  return (
    <section className={styles.steps} aria-labelledby="landing-steps-title">
      <Container size="xl">
        <div className={styles.stepsGrid}>
          <div className={styles.introCol}>
            <div className={styles.stepsIntro} data-reveal>
              <p className={styles.sectionEyebrow}>{t("landing.stepsEyebrow")}</p>
              <Heading level={2} size="2xl" id="landing-steps-title">
                {t("landing.stepsTitle")}
              </Heading>
              <Text tone="secondary" className={styles.sectionSubtitle}>
                {t("landing.stepsBody")}
              </Text>
              <p className={styles.stepsNote}>
                <CheckIcon width="18" height="18" />
                <span>{t("landing.stepsNote")}</span>
              </p>
            </div>

            <div className={styles.console} data-active={activeKey} aria-hidden="true">
              <div className={styles.consoleBar}>
                <span className={styles.dots}>
                  <span />
                  <span />
                  <span />
                </span>
                <span className={styles.consoleFile}>{t("landing.pathPreviewFile")}</span>
                <span className={styles.consoleCount}>
                  0{active + 1} / 0{stepKeys.length}
                </span>
              </div>

              <div className={styles.consoleTitleRow}>
                <span className={styles.consoleSignal} />
                <span className={styles.consoleTitle}>
                  {t(`landing.steps.${activeKey}.title`)}
                </span>
              </div>

              <div className={styles.stage}>
                <div className={`${styles.layer} ${styles.layerRead}`}>
                  <span className={styles.skeletonLg} />
                  <span className={styles.skeletonMd} />
                  <span className={styles.skeletonSm} />
                  <div className={styles.codeChip}>
                    <span className={styles.tokKeyword}>int</span> completedLessons ={" "}
                    <span className={styles.tokNumber}>3</span>;
                  </div>
                </div>

                <div className={`${styles.layer} ${styles.layerPractice}`}>
                  <div className={styles.miniEditor}>
                    <span className={styles.codeLine}>
                      <span className={styles.lineNo}>1</span>
                      <span>
                        <span className={styles.tokKeyword}>string</span> pilot ={" "}
                        <span className={styles.tokString}>&quot;Ada&quot;</span>;
                      </span>
                    </span>
                    <span className={styles.codeLine}>
                      <span className={styles.lineNo}>2</span>
                      <span>
                        Console.<span className={styles.tokFunction}>WriteLine</span>(
                      </span>
                    </span>
                    <span className={styles.codeLine}>
                      <span className={styles.lineNo}>3</span>
                      <span>
                        {"    "}
                        <span className={styles.tokString}>
                          $&quot;pilot: &#123;pilot&#125;&quot;
                        </span>
                        );
                        <span className={styles.caret} />
                      </span>
                    </span>
                  </div>
                </div>

                <div className={`${styles.layer} ${styles.layerCheck}`}>
                  <div className={styles.checkList}>
                    {[0, 1, 2].map((row) => (
                      <div key={row} className={styles.checkRow}>
                        <span className={styles.checkMark}>
                          <CheckIcon width="13" height="13" />
                        </span>
                        <span
                          className={styles.checkBar}
                          style={{ width: `${[86, 72, 60][row]}%` }}
                        />
                      </div>
                    ))}
                  </div>
                  <div className={styles.checkResult}>
                    <span className={styles.checkResultIcon}>
                      <CheckIcon width="14" height="14" />
                    </span>
                    {t("landing.deck.checkPass")}
                  </div>
                </div>
              </div>

              <div className={styles.consoleFoot}>
                {stepKeys.map((key, index) => (
                  <span
                    key={key}
                    className={index <= active ? styles.footDotOn : styles.footDot}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className={styles.stepListWrap}>
            <span className={styles.rail} aria-hidden="true">
              <span className={styles.railFill} />
            </span>
            <ol
              className={styles.stepList}
              ref={listRef}
              style={{ "--step-fill": fill } as CSSProperties}
            >
              {stepKeys.map((key, index) => (
                <li
                  key={key}
                  className={`${styles.stepItem} ${index === active ? styles.stepItemActive : ""}`}
                  data-reveal
                  data-step-index={index}
                >
                  <span className={styles.stepNumber} aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className={styles.stepBody}>
                    <Heading level={3} size="md">
                      {t(`landing.steps.${key}.title`)}
                    </Heading>
                    <Text tone="secondary">{t(`landing.steps.${key}.body`)}</Text>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Container>
    </section>
  );
}
