import {
  cloneElement,
  useId,
  useState,
  type FocusEventHandler,
  type KeyboardEventHandler,
  type MouseEventHandler,
  type ReactElement,
  type ReactNode,
} from "react";
import { cx } from "../utils/cx";
import styles from "./tooltip.module.css";

type TooltipTriggerProps = {
  "aria-describedby"?: string;
  onMouseEnter?: MouseEventHandler<HTMLElement>;
  onMouseLeave?: MouseEventHandler<HTMLElement>;
  onFocus?: FocusEventHandler<HTMLElement>;
  onBlur?: FocusEventHandler<HTMLElement>;
  onKeyDown?: KeyboardEventHandler<HTMLElement>;
};

export interface TooltipProps {
  /** Tooltip text. */
  content: ReactNode;
  /** A single trigger element; it receives the ARIA wiring and event handlers. */
  children: ReactElement<TooltipTriggerProps>;
  placement?: "top" | "bottom";
}

/**
 * Tooltip on hover and keyboard focus. `aria-describedby` is attached to the trigger
 * element itself (the focused element), so screen readers announce it. Escape hides it.
 */
export function Tooltip({ content, children, placement = "top" }: TooltipProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);

  const show = () => setVisible(true);
  const hide = () => setVisible(false);

  return (
    <span className={styles.wrapper}>
      {cloneElement(children, {
        "aria-describedby": visible ? id : children.props["aria-describedby"],
        onMouseEnter: (event) => {
          children.props.onMouseEnter?.(event);
          show();
        },
        onMouseLeave: (event) => {
          children.props.onMouseLeave?.(event);
          hide();
        },
        onFocus: (event) => {
          children.props.onFocus?.(event);
          show();
        },
        onBlur: (event) => {
          children.props.onBlur?.(event);
          hide();
        },
        onKeyDown: (event) => {
          children.props.onKeyDown?.(event);
          if (event.key === "Escape") hide();
        },
      })}
      {visible ? (
        <span role="tooltip" id={id} className={cx(styles.tooltip, styles[placement])}>
          {content}
        </span>
      ) : null}
    </span>
  );
}
