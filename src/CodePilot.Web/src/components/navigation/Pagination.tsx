import { cx } from "../utils/cx";
import styles from "./pagination.module.css";

export interface PaginationProps {
  /** Current page (1-based). */
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  /** Accessible name for the navigation landmark. */
  label?: string;
  /** How many page numbers to show around the current page. */
  siblingCount?: number;
  className?: string;
}

function range(start: number, end: number): number[] {
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

/** Page range with ellipses, mirroring common pagination UX. */
function buildPages(page: number, pageCount: number, siblingCount: number): Array<number | "ellipsis"> {
  const totalSlots = siblingCount * 2 + 5;
  if (pageCount <= totalSlots) return range(1, pageCount);

  const left = Math.max(2, page - siblingCount);
  const right = Math.min(pageCount - 1, page + siblingCount);
  const pages: Array<number | "ellipsis"> = [1];

  if (left > 2) pages.push("ellipsis");
  pages.push(...range(left, right));
  if (right < pageCount - 1) pages.push("ellipsis");
  pages.push(pageCount);

  return pages;
}

/** Accessible pagination control with prev/next and numbered pages. */
export function Pagination({ page, pageCount, onPageChange, label = "Pagination", siblingCount = 1, className }: PaginationProps) {
  const pages = buildPages(page, pageCount, siblingCount);

  return (
    <nav aria-label={label} className={cx(styles.pagination, className)}>
      <ul className={styles.list}>
        <li>
          <button
            type="button"
            className={styles.control}
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            aria-label="Previous page"
          >
            ‹
          </button>
        </li>
        {pages.map((entry, index) =>
          entry === "ellipsis" ? (
            <li key={`ellipsis-${index}`} className={styles.ellipsis} aria-hidden="true">
              …
            </li>
          ) : (
            <li key={entry}>
              <button
                type="button"
                className={cx(styles.control, entry === page && styles.current)}
                onClick={() => onPageChange(entry)}
                aria-current={entry === page ? "page" : undefined}
                aria-label={`Page ${entry}`}
              >
                {entry}
              </button>
            </li>
          ),
        )}
        <li>
          <button
            type="button"
            className={styles.control}
            onClick={() => onPageChange(page + 1)}
            disabled={page >= pageCount}
            aria-label="Next page"
          >
            ›
          </button>
        </li>
      </ul>
    </nav>
  );
}
