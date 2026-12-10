import { LOCALES, type LocaleCode } from "./catalog";

/** Text direction declared by the registry (only LTR today; RTL-ready). */
export function localeDirection(locale: LocaleCode): "ltr" | "rtl" {
  return LOCALES.find((entry) => entry.code === locale)?.dir ?? "ltr";
}

/**
 * Synchronises the document language with the active locale, before the first
 * render and after every successful switch. `dir` comes from the registry so RTL
 * locales need no extra code here.
 */
export function applyDocumentLocale(locale: LocaleCode): void {
  const root = document.documentElement;
  root.lang = locale;
  root.dir = localeDirection(locale);
}
