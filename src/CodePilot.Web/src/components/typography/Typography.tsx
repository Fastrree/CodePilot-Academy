import type { ElementType, HTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";
import styles from "./typography.module.css";

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Semantic level (1–6); also selects the default visual size. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Visual size override (keeps the semantic level independent of the look). */
  size?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl";
  children?: ReactNode;
}

/** Heading. The level is semantic; `size` only changes the visual scale. */
export function Heading({ level = 2, size, className, children, ...rest }: HeadingProps) {
  const Component = `h${level}` as ElementType;
  return (
    <Component
      className={cx(styles.heading, styles[`heading${level}`], size && styles[`size-${size}`], className)}
      {...rest}
    >
      {children}
    </Component>
  );
}

export type TextTone = "default" | "secondary" | "muted" | "inverse" | "primary" | "danger" | "success" | "warning" | "info";

export interface TextProps extends HTMLAttributes<HTMLParagraphElement> {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  tone?: TextTone;
  weight?: "regular" | "medium" | "semibold" | "bold";
  as?: ElementType;
  children?: ReactNode;
}

/** Body text with size/tone/weight variants. */
export function Text({ size = "md", tone = "default", weight, as, className, children, ...rest }: TextProps) {
  const Component = as ?? "p";
  return (
    <Component
      className={cx(styles.text, styles[`size-${size}`], styles[`tone-${tone}`], weight && styles[`weight-${weight}`], className)}
      {...rest}
    >
      {children}
    </Component>
  );
}

export interface LabelProps extends HTMLAttributes<HTMLLabelElement> {
  /** Associates the label with a control. */
  htmlFor?: string;
  /** Shows the required indicator; the control itself must also be `required`. */
  required?: boolean;
  children?: ReactNode;
}

/** Form label; never replaced by a placeholder. */
export function Label({ required = false, className, children, ...rest }: LabelProps) {
  return (
    <label className={cx(styles.label, className)} data-required={required || undefined} {...rest}>
      {children}
      {required ? (
        <span className={styles.requiredMark} aria-hidden="true">
          *
        </span>
      ) : null}
    </label>
  );
}

export interface CodeTextProps extends HTMLAttributes<HTMLElement> {
  /** Renders a block `<pre><code>` instead of inline `<code>`. */
  block?: boolean;
  children?: ReactNode;
}

/** Monospace code text (inline or block). */
export function CodeText({ block = false, className, children, ...rest }: CodeTextProps) {
  if (block) {
    return (
      <pre className={cx(styles.codeBlock, className)} {...rest}>
        <code>{children}</code>
      </pre>
    );
  }

  return (
    <code className={cx(styles.code, className)} {...rest}>
      {children}
    </code>
  );
}
