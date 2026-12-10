import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";
import styles from "./link.module.css";

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Renders `target="_blank"` with `rel="noreferrer noopener"`. */
  external?: boolean;
  tone?: "default" | "muted" | "subtle";
  underline?: "always" | "hover";
  children?: ReactNode;
}

/** Text link. External links are hardened automatically. */
export function Link({
  external = false,
  tone = "default",
  underline = "hover",
  className,
  children,
  target,
  rel,
  ...rest
}: LinkProps) {
  return (
    <a
      className={cx(styles.link, styles[`tone-${tone}`], styles[`underline-${underline}`], className)}
      target={external ? "_blank" : target}
      rel={external ? "noreferrer noopener" : rel}
      {...rest}
    >
      {children}
    </a>
  );
}
