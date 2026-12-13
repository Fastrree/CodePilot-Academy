import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";
import styles from "./button.module.css";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner and blocks interaction; the button stays in the tab order. */
  loading?: boolean;
  fullWidth?: boolean;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  children?: ReactNode;
}

/** Primary action button. `type` defaults to `button` (never submits a form by accident). */
export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  startIcon,
  endIcon,
  type = "button",
  disabled,
  className,
  children,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <button
      type={type}
      className={cx(styles.button, styles[variant], styles[size], fullWidth && styles.fullWidth, className)}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <span className={styles.spinner} aria-hidden="true" /> : startIcon ? <span aria-hidden="true">{startIcon}</span> : null}
      <span className={styles.label}>{children}</span>
      {endIcon ? <span aria-hidden="true">{endIcon}</span> : null}
    </button>
  );
}

export type IconButtonVariant = "ghost" | "outline" | "solid";

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Required accessible name for an icon-only control. */
  "aria-label": string;
  variant?: IconButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: ReactNode;
}

/** Square icon-only button. `aria-label` is mandatory (enforced by the type). */
export function IconButton({
  variant = "ghost",
  size = "md",
  loading = false,
  type = "button",
  disabled,
  className,
  children,
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      className={cx(styles.iconButton, styles[`icon-${variant}`], styles[`icon-size-${size}`], className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? (
        <span className={styles.spinner} aria-hidden="true" />
      ) : (
        // The visible glyph is decorative; the button is named by `aria-label`.
        // sm keeps a 36x36 visible icon inside a 44x44 reserved hit target (C+, M39-4F-005).
        <span className={cx(size === "sm" && styles.iconGlyphSm)} aria-hidden="true">
          {children}
        </span>
      )}
    </button>
  );
}
