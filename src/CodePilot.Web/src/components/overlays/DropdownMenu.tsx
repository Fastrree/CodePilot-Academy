import { useEffect, useId, useRef, useState } from "react";
import { cx } from "../utils/cx";
import styles from "./dropdown-menu.module.css";

export interface DropdownMenuItem {
  label: string;
  onSelect?: () => void;
  disabled?: boolean;
  /** Renders the item as destructive (danger tone). */
  destructive?: boolean;
}

export interface DropdownMenuProps {
  /** Accessible name for the trigger button. */
  label: string;
  items: DropdownMenuItem[];
  align?: "start" | "end";
  className?: string;
}

/**
 * Menu button with a `role="menu"` list: Arrow keys move, Home/End jump, Enter/Space
 * select, Escape closes and returns focus to the trigger; a click outside closes it.
 */
export function DropdownMenu({ label, items, align = "start", className }: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = useId();

  const close = (focusTrigger = true) => {
    setOpen(false);
    setActiveIndex(-1);
    if (focusTrigger) triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        close(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (open && activeIndex >= 0) {
      itemRefs.current[activeIndex]?.focus();
    }
  }, [open, activeIndex]);

  const enabledIndexes = items.map((item, index) => (item.disabled ? -1 : index)).filter((index) => index >= 0);

  const move = (direction: 1 | -1) => {
    if (enabledIndexes.length === 0) return;
    const current = enabledIndexes.indexOf(activeIndex);
    const next = current === -1 ? (direction === 1 ? 0 : enabledIndexes.length - 1) : (current + direction + enabledIndexes.length) % enabledIndexes.length;
    setActiveIndex(enabledIndexes[next]);
  };

  const select = (item: DropdownMenuItem) => {
    if (item.disabled) return;
    item.onSelect?.();
    close();
  };

  return (
    <div ref={wrapperRef} className={cx(styles.wrapper, className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        className={cx(styles.trigger, open && styles.triggerOpen)}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setOpen(true);
            move(1);
          }
        }}
      >
        {label}
        <span className={styles.caret} aria-hidden="true" />
      </button>
      {open ? (
        <div
          id={menuId}
          role="menu"
          aria-label={label}
          className={cx(styles.menu, styles[align])}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              move(1);
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              move(-1);
            } else if (event.key === "Home") {
              event.preventDefault();
              setActiveIndex(enabledIndexes[0] ?? -1);
            } else if (event.key === "End") {
              event.preventDefault();
              setActiveIndex(enabledIndexes[enabledIndexes.length - 1] ?? -1);
            } else if (event.key === "Escape") {
              event.preventDefault();
              close();
            }
          }}
        >
          {items.map((item, index) => (
            <button
              key={item.label}
              ref={(node) => {
                itemRefs.current[index] = node;
              }}
              type="button"
              role="menuitem"
              tabIndex={-1}
              disabled={item.disabled}
              className={cx(styles.item, item.destructive && styles.destructive)}
              onClick={() => select(item)}
              onMouseEnter={() => setActiveIndex(index)}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
