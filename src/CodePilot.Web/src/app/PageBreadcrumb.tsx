import { useTranslation } from "react-i18next";
import { Link } from "../router";
import styles from "./PageBreadcrumb.module.css";

export interface PageBreadcrumbItem {
  label: string;
  to?: string;
}

/** App-layer breadcrumb using client-side navigation (same visual tokens as the design system). */
export function PageBreadcrumb({ items }: { items: PageBreadcrumbItem[] }) {
  const { t } = useTranslation();

  return (
    <nav aria-label={t("navigation.breadcrumb.label")} className={styles.nav}>
      <ol className={styles.list}>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className={styles.item}>
              {item.to && !isLast ? (
                <Link to={item.to} className={styles.link}>
                  {item.label}
                </Link>
              ) : (
                <span className={styles.current} aria-current={isLast ? "page" : undefined}>
                  {item.label}
                </span>
              )}
              {!isLast ? (
                <span className={styles.separator} aria-hidden="true">
                  /
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
