import { useId, type InputHTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { mergeDescribedBy } from "../utils/aria";
import styles from "./switch.module.css";

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "role"> {
  label: string;
  description?: string;
}

/**
 * On/off switch built on a native checkbox with `role="switch"`, so keyboard and
 * assistive-tech behavior come from the platform (Space toggles, label is the name).
 */
export function Switch({ label, description, className, id, ...rest }: SwitchProps) {
  const generatedId = useId();
  const controlId = id ?? `switch-${generatedId}`;
  const descriptionId = description ? `${controlId}-description` : undefined;

  return (
    <div className={cx(styles.wrapper, className)}>
      <div className={styles.row}>
        <input
          type="checkbox"
          role="switch"
          id={controlId}
          className={styles.input}
          aria-describedby={mergeDescribedBy(descriptionId)}
          {...rest}
        />
        <label htmlFor={controlId}>{label}</label>
      </div>
      {description ? (
        <p id={descriptionId} className={styles.description}>
          {description}
        </p>
      ) : null}
    </div>
  );
}
