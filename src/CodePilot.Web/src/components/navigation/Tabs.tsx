import { useId, useRef, useState, type ReactNode } from "react";
import { cx } from "../utils/cx";
import styles from "./tabs.module.css";

export interface TabItem {
  id: string;
  label: string;
  content?: ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  /** Accessible name for the tab list. */
  label: string;
  items: TabItem[];
  /** Controlled active tab. */
  activeId?: string;
  /** Initial tab when uncontrolled. */
  defaultActiveId?: string;
  onChange?: (id: string) => void;
  className?: string;
}

/**
 * Tabs following the WAI-ARIA tabs pattern: roving tabindex, Left/Right/Home/End
 * keyboard navigation and correct `tab`/`tabpanel` relationships.
 */
export function Tabs({ label, items, activeId, defaultActiveId, onChange, className }: TabsProps) {
  const baseId = useId();
  const [internal, setInternal] = useState(defaultActiveId ?? items[0]?.id ?? "");
  const current = activeId ?? internal;
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const enabled = items.filter((item) => !item.disabled);

  const activate = (id: string) => {
    if (activeId === undefined) setInternal(id);
    onChange?.(id);
  };

  const move = (direction: 1 | -1 | "first" | "last") => {
    if (enabled.length === 0) return;
    let nextIndex: number;
    if (direction === "first") nextIndex = 0;
    else if (direction === "last") nextIndex = enabled.length - 1;
    else {
      const index = enabled.findIndex((item) => item.id === current);
      nextIndex = (index + direction + enabled.length) % enabled.length;
    }
    const next = enabled[nextIndex];
    activate(next.id);
    const target = items.findIndex((item) => item.id === next.id);
    tabRefs.current[target]?.focus();
  };

  const activeItem = items.find((item) => item.id === current);

  return (
    <div className={cx(styles.tabs, className)}>
      <div role="tablist" aria-label={label} className={styles.list}>
        {items.map((item, index) => {
          const selected = item.id === current;
          return (
            <button
              key={item.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              disabled={item.disabled}
              className={cx(styles.tab, selected && styles.active)}
              onClick={() => activate(item.id)}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight") {
                  event.preventDefault();
                  move(1);
                } else if (event.key === "ArrowLeft") {
                  event.preventDefault();
                  move(-1);
                } else if (event.key === "Home") {
                  event.preventDefault();
                  move("first");
                } else if (event.key === "End") {
                  event.preventDefault();
                  move("last");
                }
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {activeItem ? (
        <div
          role="tabpanel"
          id={`${baseId}-panel-${activeItem.id}`}
          aria-labelledby={`${baseId}-tab-${activeItem.id}`}
          tabIndex={0}
          className={styles.panel}
        >
          {activeItem.content}
        </div>
      ) : null}
    </div>
  );
}
