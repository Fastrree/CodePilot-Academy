/**
 * Compile-time contract for the localized design-system components.
 *
 * This file has no runtime tests on purpose: it is type-checked by `npm run typecheck`
 * (and by the production build), so an API that stopped requiring its texts — or one
 * that required an unused text prop — would fail the build. `@ts-expect-error` turns a
 * *missing* error into a compile failure too.
 */
import { Alert, Breadcrumb, Dialog, Pagination } from "./index";
import { ThemeToggle } from "../theme";

export function designSystemApiTypeChecks(): void {
  // @ts-expect-error ThemeToggle requires its group label and every mode label (no English defaults).
  void <ThemeToggle />;

  // @ts-expect-error ThemeToggle requires the per-mode labels, not only the group label.
  void <ThemeToggle label="Theme" />;

  // @ts-expect-error A dismissible Alert must provide the accessible name of its dismiss control.
  void <Alert onDismiss={() => undefined}>Saved</Alert>;

  // @ts-expect-error A non-dismissible Alert must not require (or accept) a dismiss label.
  void <Alert dismissLabel="Dismiss">Saved</Alert>;

  // @ts-expect-error Dialog requires the accessible name of its close control.
  void <Dialog open onClose={() => undefined} title="Title" />;

  // @ts-expect-error Breadcrumb requires the navigation landmark label.
  void <Breadcrumb items={[{ label: "Home" }]} />;

  // @ts-expect-error Pagination requires its full set of accessible labels.
  void <Pagination page={1} pageCount={2} onPageChange={() => undefined} />;
}
