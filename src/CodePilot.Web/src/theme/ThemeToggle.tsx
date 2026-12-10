import { useId } from "react";
import { cx } from "../components/utils/cx";
import { themeModes, type ThemeMode } from "./theme";
import { useTheme } from "./ThemeProvider";
import styles from "./ThemeToggle.module.css";

export interface ThemeToggleProps {
  /** Accessible group label. */
  label?: string;
  /**
   * Per-option labels. Kept as props (English defaults) so the control carries no
   * hardcoded copy once i18n lands (CP-FE-010); the design system does not own copy.
   */
  labels?: Partial<Record<ThemeMode, string>>;
  className?: string;
}

const DEFAULT_LABELS: Record<ThemeMode, string> = {
  light: "Light",
  dark: "Dark",
  system: "System",
};

/**
 * Accessible theme picker: a native radio group (keyboard + screen-reader friendly),
 * so no custom ARIA is needed.
 */
export function ThemeToggle({ label = "Theme", labels, className }: ThemeToggleProps) {
  const { mode, setMode } = useTheme();
  const name = useId();

  return (
    <fieldset className={cx(styles.fieldset, className)}>
      <legend className={styles.legend}>{label}</legend>
      <div className={styles.options}>
        {themeModes.map((option) => (
          <label key={option} className={cx(styles.option, mode === option && styles.selected)}>
            <input
              type="radio"
              name={name}
              value={option}
              checked={mode === option}
              onChange={() => setMode(option)}
            />
            <span>{labels?.[option] ?? DEFAULT_LABELS[option]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
