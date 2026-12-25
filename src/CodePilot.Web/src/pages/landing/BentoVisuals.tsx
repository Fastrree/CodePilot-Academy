import { useTranslation } from "react-i18next";
import { CheckIcon, SparkIcon } from "./icons";
import styles from "./BentoVisuals.module.css";

/**
 * Decorative product vignettes for the bento feature cards.
 * They are hidden from assistive technology; the card heading and body carry
 * the meaning, so nothing here pretends to be live data.
 */

export function PracticeVisual() {
  const { t } = useTranslation("app");
  return (
    <div className={`${styles.visual} ${styles.practiceVisual}`} aria-hidden="true">
      <div className={styles.console}>
        <div className={styles.consoleBar}>
          <span className={styles.dots}>
            <span />
            <span />
            <span />
          </span>
          <span className={styles.consoleFile}>Program.cs</span>
        </div>
        <pre className={styles.consoleCode}>
          <code>
            <span className={styles.tokKeyword}>string</span> pilot ={" "}
            <span className={styles.tokString}>&quot;Ada&quot;</span>;{"\n"}
            <span className={styles.tokKeyword}>int</span> waypoints ={" "}
            <span className={styles.tokNumber}>2</span>;{"\n"}
            Console.<span className={styles.tokFunction}>WriteLine</span>(
            <span className={styles.tokString}>&quot;pilot: ready&quot;</span>);
          </code>
        </pre>
        <div className={styles.consoleResult}>
          <span className={styles.resultIcon}>
            <CheckIcon width="14" height="14" />
          </span>
          <span>{t("landing.bento.checksPassed")}</span>
        </div>
      </div>
    </div>
  );
}

export function PathVisual() {
  const { t } = useTranslation("app");
  const steps = ["pathPreviewPoint1", "pathPreviewPoint2", "pathPreviewPoint3"] as const;
  return (
    <div className={`${styles.visual} ${styles.pathVisual}`} aria-hidden="true">
      <p className={styles.visualLabel}>{t("landing.bento.pathLabel")}</p>
      <ol className={styles.route}>
        {steps.map((key, index) => (
          <li key={key} className={styles.routeStep}>
            <span className={styles.routeNode}>
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className={styles.routeBody}>
              <span
                className={styles.routeBar}
                style={{ width: `${[82, 66, 48][index]}%` }}
              />
            </span>
            <span className={index < 2 ? styles.routeReady : styles.routeSoon}>
              {index < 2 ? <CheckIcon width="13" height="13" /> : null}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function ProgressVisual() {
  const { t } = useTranslation("app");
  return (
    <div className={`${styles.visual} ${styles.progressVisual}`} aria-hidden="true">
      <div className={styles.ring}>
        <svg viewBox="0 0 120 120" width="112" height="112" focusable="false">
          <circle
            className={styles.ringTrack}
            cx="60"
            cy="60"
            r="48"
            fill="none"
            strokeWidth="8"
          />
          <circle
            className={styles.ringValue}
            cx="60"
            cy="60"
            r="48"
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray="50 100"
            transform="rotate(-90 60 60)"
          />
        </svg>
        <span className={styles.ringLabel}>50%</span>
      </div>
      <div className={styles.progressMeta}>
        <span className={styles.progressPill}>
          <CheckIcon width="13" height="13" />
          {t("landing.bento.progressCaption")}
        </span>
        <span className={styles.progressNote}>{t("landing.bento.savedToAccount")}</span>
      </div>
    </div>
  );
}

export function LanguageVisual() {
  const { t } = useTranslation("app");
  return (
    <div className={`${styles.visual} ${styles.languageVisual}`} aria-hidden="true">
      <div className={styles.langRow}>
        <span className={styles.langTag}>EN</span>
        <span className={styles.langTrack}>
          <span className={styles.langFill} style={{ width: "72%" }} />
        </span>
      </div>
      <span className={styles.langSwap}>
        <SparkIcon width="15" height="15" />
      </span>
      <div className={styles.langRow}>
        <span className={styles.langTagAccent}>TR</span>
        <span className={styles.langPair}>{t("landing.bento.languagePair")}</span>
      </div>
    </div>
  );
}
