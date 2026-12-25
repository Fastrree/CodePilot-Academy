import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { useTranslation } from "react-i18next";
import { Heading, Text } from "../../components";
import { CheckIcon, PauseIcon, PlayIcon, SparkIcon } from "./icons";
import styles from "./HeroDeck.module.css";

const tabs = ["plan", "editor", "check"] as const;
type DeckTab = (typeof tabs)[number];

const tabLabelKeys = {
  plan: "landing.deck.tabPlan",
  editor: "landing.deck.tabEditor",
  check: "landing.deck.tabCheck",
} as const satisfies Record<DeckTab, string>;

const previewKeys = ["pathPreviewPoint1", "pathPreviewPoint2", "pathPreviewPoint3"] as const;
const checkKeys = ["checkItem1", "checkItem2", "checkItem3"] as const;
const hintKeys = ["hintHighlighting", "hintTemplate", "hintSuggestions"] as const;

const AUTO_ADVANCE_MS = 5200;

const prefersReducedMotion = () => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

/**
 * Interactive "cockpit" preview shown beside the landing headline.
 *
 * - A WAI-ARIA tab set (arrow keys / Home / End) switching between the flight
 *   plan, a static editor preview and a static check preview. All panels stay
 *   mounted so `aria-controls` always resolves; `hidden` removes inactive ones
 *   from the accessibility tree.
 * - Auto-rotation starts only when motion is allowed. It pauses while hovered
 *   or focused, can be paused/played with an explicit control (WCAG 2.2.2), and
 *   stops for good as soon as the visitor picks a tab.
 * - Subtle pointer tilt/spotlight is CSS-variable driven and skipped for
 *   reduced motion or coarse pointers. All content is visible without JS effects.
 */
export function HeroDeck() {
  const { t } = useTranslation("app");
  const [active, setActive] = useState<DeckTab>("plan");
  // Rotation starts off (safe for reduced motion / no matchMedia) and is
  // enabled after mount when the user allows motion.
  const [rotating, setRotating] = useState(false);
  const baseId = useId();
  const shellRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const interacted = useRef(false);
  const hovered = useRef(false);
  const focused = useRef(false);
  // Set when the visitor explicitly presses "play", so hover-pausing does not
  // immediately swallow the request to resume rotation.
  const explicitPlay = useRef(false);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    setRotating(true);
  }, []);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setInterval(() => {
      if (interacted.current || focused.current || document.hidden) return;
      if (hovered.current && !explicitPlay.current) return;
      setActive((current) => tabs[(tabs.indexOf(current) + 1) % tabs.length]);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [rotating]);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;
    if (typeof window.matchMedia !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    let frame = 0;
    const target = { rx: 0, ry: 0, mx: 50, my: 50 };
    const current = { rx: 0, ry: 0, mx: 50, my: 50 };

    const apply = () => {
      frame = 0;
      current.rx += (target.rx - current.rx) * 0.14;
      current.ry += (target.ry - current.ry) * 0.14;
      current.mx += (target.mx - current.mx) * 0.14;
      current.my += (target.my - current.my) * 0.14;
      shell.style.setProperty("--deck-rx", `${current.rx.toFixed(2)}deg`);
      shell.style.setProperty("--deck-ry", `${current.ry.toFixed(2)}deg`);
      shell.style.setProperty("--deck-mx", `${current.mx.toFixed(1)}%`);
      shell.style.setProperty("--deck-my", `${current.my.toFixed(1)}%`);
      const settled =
        Math.abs(target.rx - current.rx) < 0.02 &&
        Math.abs(target.ry - current.ry) < 0.02 &&
        Math.abs(target.mx - current.mx) < 0.2 &&
        Math.abs(target.my - current.my) < 0.2;
      if (!settled) {
        frame = requestAnimationFrame(apply);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onMove = (event: PointerEvent) => {
      const rect = shell.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      target.ry = (px - 0.5) * 7;
      target.rx = (0.5 - py) * 6;
      target.mx = px * 100;
      target.my = py * 100;
      schedule();
    };
    const onLeave = () => {
      target.rx = 0;
      target.ry = 0;
      schedule();
    };

    shell.addEventListener("pointermove", onMove);
    shell.addEventListener("pointerleave", onLeave);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      shell.removeEventListener("pointermove", onMove);
      shell.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const select = (tab: DeckTab) => {
    interacted.current = true;
    explicitPlay.current = false;
    setRotating(false);
    setActive(tab);
  };

  const toggleRotation = () => {
    setRotating((current) => {
      const next = !current;
      interacted.current = !next;
      explicitPlay.current = next;
      return next;
    });
  };

  const handleTabKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const currentIndex = tabs.indexOf(active);
    let nextIndex: number;
    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
    else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = tabs.length - 1;
    else return;
    event.preventDefault();
    select(tabs[nextIndex]);
    tabRefs.current[nextIndex]?.focus();
  };

  const panelProps = (tab: DeckTab) => ({
    role: "tabpanel" as const,
    id: `${baseId}-panel-${tab}`,
    "aria-labelledby": `${baseId}-tab-${tab}`,
    tabIndex: 0,
    hidden: active !== tab,
  });

  return (
    <div className={styles.deckWrap} data-hero-reveal>
      <span className={styles.floatBadge} aria-hidden="true">
        <SparkIcon width="14" height="14" />
        {t("landing.deck.floatingBadge")}
      </span>

      <div
        ref={shellRef}
        className={styles.shell}
        onPointerEnter={() => {
          hovered.current = true;
        }}
        onPointerLeave={() => {
          hovered.current = false;
        }}
        onFocusCapture={(event) => {
          // The play/pause control is the visitor's own override; focusing it
          // should not keep auto-rotation blocked.
          focused.current = (event.target as HTMLElement) !== toggleRef.current;
        }}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            focused.current = false;
          }
        }}
      >
        <span className={styles.spotlight} aria-hidden="true" />

        <div className={styles.chrome} aria-hidden="true">
          <span className={styles.dots}>
            <span />
            <span />
            <span />
          </span>
          <span className={styles.file}>{t("landing.pathPreviewFile")}</span>
          <span className={styles.tag}>{t("landing.pathPreviewLabel")}</span>
        </div>

        <div className={styles.tabsRow}>
          <div
            role="tablist"
            aria-label={t("landing.deck.tabsLabel")}
            className={styles.tabs}
            onKeyDown={handleTabKeyDown}
          >
            {tabs.map((tab, index) => (
              <button
                key={tab}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${tab}`}
                aria-selected={active === tab}
                aria-controls={`${baseId}-panel-${tab}`}
                tabIndex={active === tab ? 0 : -1}
                className={styles.tab}
                onClick={() => select(tab)}
              >
                <span className={styles.tabIndex} aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {t(tabLabelKeys[tab])}
              </button>
            ))}
          </div>

          <button
            ref={toggleRef}
            type="button"
            className={styles.rotationToggle}
            aria-label={t(rotating ? "landing.deck.pauseRotation" : "landing.deck.playRotation")}
            title={t(rotating ? "landing.deck.pauseRotation" : "landing.deck.playRotation")}
            onClick={toggleRotation}
          >
            {rotating ? <PauseIcon width="16" height="16" /> : <PlayIcon width="16" height="16" />}
          </button>
        </div>

        <div className={styles.panelWrap}>
          <div {...panelProps("plan")} className={`${styles.panel} ${styles.planPanel}`}>
            <Heading level={2} size="lg" id="landing-preview-title" className={styles.planTitle}>
              {t("landing.pathPreviewTitle")}
            </Heading>
            <Text className={styles.planText}>{t("landing.pathPreviewBody")}</Text>

            <ol className={styles.previewList}>
              {previewKeys.map((key, index) => (
                <li key={key} className={styles.previewItem}>
                  <span className={styles.previewNumber} aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className={styles.previewTitle}>{t(`landing.${key}`)}</span>
                  <span
                    className={index < 2 ? styles.previewStatusReady : styles.previewStatusSoon}
                  >
                    {t(index < 2 ? "landing.pathPreviewReady" : "landing.pathPreviewSoon")}
                  </span>
                </li>
              ))}
            </ol>

            <figure className={styles.snippetFigure}>
              <figcaption className={styles.snippetLabel}>
                {t("landing.pathPreviewCodeLabel")}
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

          <div {...panelProps("editor")} className={`${styles.panel} ${styles.editorPanel}`}>
            <div className={styles.editorHeader}>
              <p className={styles.panelLabel}>{t("landing.deck.editorLabel")}</p>
              <span className={styles.editorFile} aria-hidden="true">
                {t("landing.deck.editorFile")}
              </span>
            </div>

            <pre className={styles.code} aria-hidden="true">
              <code>
                <span className={styles.codeLine}>
                  <span className={styles.lineNo}>1</span>
                  <span className={styles.tokComment}>// Flight plan</span>
                </span>
                <span className={styles.codeLine}>
                  <span className={styles.lineNo}>2</span>
                  <span>
                    <span className={styles.tokKeyword}>string</span> pilot ={" "}
                    <span className={styles.tokString}>&quot;Ada&quot;</span>;
                  </span>
                </span>
                <span className={styles.codeLine}>
                  <span className={styles.lineNo}>3</span>
                  <span>
                    <span className={styles.tokKeyword}>int</span> waypoints ={" "}
                    <span className={styles.tokNumber}>2</span>;
                  </span>
                </span>
                <span className={styles.codeLine}>
                  <span className={styles.lineNo}>4</span>
                  <span />
                </span>
                <span className={styles.codeLine}>
                  <span className={styles.lineNo}>5</span>
                  <span>
                    Console.<span className={styles.tokFunction}>WriteLine</span>(
                  </span>
                </span>
                <span className={styles.codeLine}>
                  <span className={styles.lineNo}>6</span>
                  <span>
                    {"    "}
                    <span className={styles.tokString}>
                      $&quot;pilot: &#123;pilot&#125;, waypoints: &#123;waypoints&#125;&quot;
                    </span>
                    );<span className={styles.caret} />
                  </span>
                </span>
              </code>
            </pre>

            <ul className={styles.hintList}>
              {hintKeys.map((key) => (
                <li key={key} className={styles.hint}>
                  <CheckIcon width="13" height="13" />
                  {t(`landing.deck.${key}`)}
                </li>
              ))}
            </ul>
          </div>

          <div {...panelProps("check")} className={`${styles.panel} ${styles.checkPanel}`}>
            <p className={styles.panelLabel}>{t("landing.deck.checkLabel")}</p>
            <ul className={styles.checkList}>
              {checkKeys.map((key, index) => (
                <li
                  key={key}
                  className={styles.checkItem}
                  style={{ "--check-index": index } as CSSProperties}
                >
                  <span className={styles.checkMark} aria-hidden="true">
                    <CheckIcon width="15" height="15" />
                  </span>
                  <span>{t(`landing.deck.${key}`)}</span>
                </li>
              ))}
            </ul>
            <div className={styles.checkResult}>
              <span className={styles.checkResultIcon} aria-hidden="true">
                <CheckIcon width="16" height="16" />
              </span>
              <span>{t("landing.deck.checkPass")}</span>
            </div>
            <p className={styles.checkNote}>{t("landing.deck.checkNote")}</p>
          </div>
        </div>

        <div className={styles.statusBar} aria-hidden="true">
          <span className={styles.statusSignal} />
          <span>{t("landing.pathPreviewTitle")}</span>
          <span className={styles.statusCount}>
            {String(tabs.indexOf(active) + 1).padStart(2, "0")} / 0{tabs.length}
          </span>
        </div>
      </div>

      <span className={styles.floatCard} aria-hidden="true">
        <span className={styles.floatRing}>
          <svg viewBox="0 0 36 36" width="36" height="36" focusable="false">
            <circle
              cx="18"
              cy="18"
              r="14"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.2"
              strokeWidth="3"
            />
            <circle
              cx="18"
              cy="18"
              r="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="44 88"
              transform="rotate(-90 18 18)"
            />
          </svg>
        </span>
        <span className={styles.floatText}>
          <span className={styles.floatLabel}>{t("landing.deck.floatingProgress")}</span>
          <span className={styles.floatMeta}>50%</span>
        </span>
      </span>
    </div>
  );
}
