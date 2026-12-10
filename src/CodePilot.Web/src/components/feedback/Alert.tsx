import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";
import styles from "./alert.module.css";

export type AlertVariant = "info" | "success" | "warning" | "danger";

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  variant?: AlertVariant;
  title?: ReactNode;
  children?: ReactNode;
  onDismiss?: () => void;
  /** Accessible name for the dismiss control. */
  dismissLabel?: string;
}

/**
 * Inline message. `warning`/`danger` use `role="alert"` (assertive); other variants
 * use `role="status"` (polite), so important problems are announced immediately.
 */
export function Alert({
  variant = "info",
  title,
  children,
  onDismiss,
  dismissLabel = "Dismiss",
  className,
  ...rest
}: AlertProps) {
  const assertive = variant === "danger" || variant === "warning";
  return (
    <div
      className={cx(styles.alert, styles[variant], className)}
      role={assertive ? "alert" : "status"}
      {...rest}
    >
      <span className={styles.icon} aria-hidden="true" />
      <div className={styles.body}>
        {title ? <p className={styles.title}>{title}</p> : null}
        {children ? <div className={styles.content}>{children}</div> : null}
      </div>
      {onDismiss ? (
        <button type="button" className={styles.dismiss} onClick={onDismiss} aria-label={dismissLabel}>
          <span aria-hidden="true">×</span>
        </button>
      ) : null}
    </div>
  );
}
