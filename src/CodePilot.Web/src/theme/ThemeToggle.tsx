import { useId } from "react";
import { cx } from "../components/utils/cx";
import { themeModes, type ThemeMode } from "./theme";
import { useTheme } from "./ThemeProvider";
import styles from "./ThemeToggle.module.css";

export interface ThemeToggleProps {
  /** Accessible name for the group (rendered as the `legend`). */
  label: string;
  /**
   * Visible label for every mode. Supplied by the app layer (see
   * `src/app/AppThemeToggle.tsx`); the design system never owns user-facing copy.
   */
  labels: Record<ThemeMode, string>;
  className?: string;
}

/**
 * Accessible theme picker: a native radio group (keyboard + screen-reader friendly),
 * so no custom ARIA is needed. It renders exactly the labels it is given.
 */
export function ThemeToggle({ label, labels, className }: ThemeToggleProps) {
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
            <span>{labels[option]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
