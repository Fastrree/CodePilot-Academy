import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";
import styles from "./alert.module.css";

export type AlertVariant = "info" | "success" | "warning" | "danger";

interface AlertBaseProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  variant?: AlertVariant;
  title?: ReactNode;
  children?: ReactNode;
}

/** A non-dismissible alert has no dismiss control, so it takes no dismiss text. */
interface AlertStatic {
  onDismiss?: undefined;
  dismissLabel?: never;
}

/** A dismissible alert always needs the accessible name of its dismiss control. */
interface AlertDismissible {
  onDismiss: () => void;
  dismissLabel: string;
}

export type AlertProps = AlertBaseProps & (AlertStatic | AlertDismissible);

/**
 * Inline message. `warning`/`danger` use `role="alert"` (assertive); other variants
 * use `role="status"` (polite), so important problems are announced immediately.
 *
 * All copy (title, children, dismiss label) comes from the caller — the design system
 * owns no user-facing text.
 */
export function Alert({ variant = "info", title, children, className, ...rest }: AlertProps) {
  const assertive = variant === "danger" || variant === "warning";
  const dismissLabel = rest.onDismiss ? rest.dismissLabel : undefined;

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
      {rest.onDismiss ? (
        <button
          type="button"
          className={styles.dismiss}
          onClick={rest.onDismiss}
          aria-label={dismissLabel}
        >
          <span aria-hidden="true">×</span>
        </button>
      ) : null}
    </div>
  );
}
