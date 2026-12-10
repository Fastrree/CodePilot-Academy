import type { CSSProperties, ElementType, HTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";
import styles from "./layout.module.css";

/** Spacing scale keys shared with the design tokens. */
export type Space = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "8" | "10" | "12" | "16" | "20" | "24";

function gapStyle(gap?: Space): CSSProperties | undefined {
  return gap ? ({ "--cp-gap": `var(--cp-space-${gap})` } as CSSProperties) : undefined;
}

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md" | "lg" | "xl" | "full";
  as?: ElementType;
  children?: ReactNode;
}

/** Centered, max-width content wrapper with responsive gutters. */
export function Container({ size = "lg", as, className, children, ...rest }: ContainerProps) {
  const Component = as ?? "div";
  return (
    <Component className={cx(styles.container, styles[size], className)} {...rest}>
      {children}
    </Component>
  );
}

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  gap?: Space;
  align?: "start" | "center" | "end" | "stretch";
  justify?: "start" | "center" | "end" | "between";
  as?: ElementType;
  children?: ReactNode;
}

/** Vertical flow with a token-based gap. */
export function Stack({ gap = "4", align, justify, as, className, style, children, ...rest }: StackProps) {
  const Component = as ?? "div";
  return (
    <Component
      className={cx(styles.stack, styles[`align-${align ?? "stretch"}`], justify && styles[`justify-${justify}`], className)}
      style={{ ...gapStyle(gap), ...style }}
      {...rest}
    >
      {children}
    </Component>
  );
}

export interface InlineProps extends HTMLAttributes<HTMLDivElement> {
  gap?: Space;
  align?: "start" | "center" | "end" | "baseline";
  justify?: "start" | "center" | "end" | "between";
  wrap?: boolean;
  as?: ElementType;
  children?: ReactNode;
}

/** Horizontal flow that wraps by default. */
export function Inline({ gap = "3", align = "center", justify, wrap = true, as, className, style, children, ...rest }: InlineProps) {
  const Component = as ?? "div";
  return (
    <Component
      className={cx(
        styles.inline,
        styles[`inline-${align}`],
        wrap && styles.wrap,
        justify && styles[`justify-${justify}`],
        className,
      )}
      style={{ ...gapStyle(gap), ...style }}
      {...rest}
    >
      {children}
    </Component>
  );
}

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  /** Fixed column count, or `"auto"` for a responsive auto-fit grid. */
  columns?: number | "auto";
  /** Minimum column width when `columns="auto"` (defaults to `16rem`). */
  minColumnWidth?: string;
  gap?: Space;
  as?: ElementType;
  children?: ReactNode;
}

/** Responsive grid: fixed columns, or auto-fit down to `minColumnWidth`. */
export function Grid({ columns = "auto", minColumnWidth = "16rem", gap = "4", as, className, style, children, ...rest }: GridProps) {
  const Component = as ?? "div";
  const columnsStyle: CSSProperties =
    columns === "auto"
      ? { gridTemplateColumns: `repeat(auto-fit, minmax(min(${minColumnWidth}, 100%), 1fr))` }
      : { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` };

  return (
    <Component className={cx(styles.grid, className)} style={{ ...columnsStyle, ...gapStyle(gap), ...style }} {...rest}>
      {children}
    </Component>
  );
}

export interface DividerProps extends HTMLAttributes<HTMLElement> {
  orientation?: "horizontal" | "vertical";
}

/** Semantic separator (`<hr>`, or a vertical `role="separator"`). */
export function Divider({ orientation = "horizontal", className, ...rest }: DividerProps) {
  if (orientation === "vertical") {
    return (
      <div
        role="separator"
        aria-orientation="vertical"
        className={cx(styles.dividerVertical, className)}
        {...rest}
      />
    );
  }

  return <hr className={cx(styles.divider, className)} {...rest} />;
}
