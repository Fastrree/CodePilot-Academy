import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";
import styles from "./indicators.module.css";

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  size?: "sm" | "md" | "lg";
  /** Accessible status text. When omitted the spinner is decorative (`aria-hidden`). */
  label?: string;
}

/** Loading spinner. Provide `label` when it is the only indication of activity. */
export function Spinner({ size = "md", label, className, ...rest }: SpinnerProps) {
  if (label) {
    return (
      <span className={cx(styles.spinnerWrapper, className)} role="status" {...rest}>
        <span className={cx(styles.spinner, styles[size])} aria-hidden="true" />
        <span className={styles.srOnly}>{label}</span>
      </span>
    );
  }

  return <span className={cx(styles.spinner, styles[size], className)} aria-hidden="true" {...rest} />;
}

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "text" | "rect" | "circle";
  width?: string;
  height?: string;
  /** For `text`, renders several stacked lines. */
  lines?: number;
}

/** Loading placeholder; always decorative (hidden from assistive tech). */
export function Skeleton({ variant = "text", width, height, lines = 1, className, ...rest }: SkeletonProps) {
  const count = variant === "text" ? Math.max(1, lines) : 1;
  return (
    <div className={cx(styles.skeletonGroup, className)} aria-hidden="true" {...rest}>
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          className={cx(styles.skeleton, styles[variant])}
          style={{ width, height }}
        />
      ))}
    </div>
  );
}

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  /** 0–100. Omit for an indeterminate bar. */
  value?: number;
  max?: number;
  /** Accessible name for the progress bar. */
  label: string;
}

/** Progress bar (`role="progressbar"` with correct value attributes). */
export function Progress({ value, max = 100, label, className, ...rest }: ProgressProps) {
  const indeterminate = value === undefined;
  const clamped = indeterminate ? 0 : Math.min(Math.max(value, 0), max);
  const percent = indeterminate ? 0 : (clamped / max) * 100;

  return (
    <div
      className={cx(styles.progress, className)}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={indeterminate ? undefined : clamped}
      data-indeterminate={indeterminate || undefined}
      {...rest}
    >
      <span className={styles.progressTrack}>
        <span
          className={cx(styles.progressBar, indeterminate && styles.progressBarIndeterminate)}
          style={{ width: `${percent}%` }}
        />
      </span>
    </div>
  );
}
