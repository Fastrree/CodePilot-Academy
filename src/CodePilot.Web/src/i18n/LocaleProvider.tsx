import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useTranslation } from "react-i18next";
import { STARTUP_NAMESPACES } from "./bootstrap";
import type { LocaleCode, Namespace } from "./catalog";
import { isSupportedLocale } from "./detect";
import { applyDocumentLocale } from "./document-locale";
import { namespaceLoader, type NamespaceLoader } from "./loader";
import { ensureNamespaces } from "./resources";
import { persistLocale } from "./storage";

/**
 * Error identifiers surfaced to the UI. The message itself is translated by the app
 * layer (`errors:language.load`), so this provider carries no copy.
 */
export type LocaleErrorCode = "language-load-failed";

export interface LocaleContextValue {
  /** Active locale. */
  locale: LocaleCode;
  /** True while a language switch is loading. */
  isChanging: boolean;
  /** Last switch failure, or `null`. */
  error: LocaleErrorCode | null;
  /** Controlled, race-safe language switch. */
  setLocale: (locale: LocaleCode) => Promise<void>;
  /** Gates a screen on the namespaces it needs (for the active locale). */
  ensureNamespaces: (namespaces: readonly Namespace[]) => Promise<void>;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export interface LocaleProviderProps {
  children: ReactNode;
  /** Locale prepared by `prepareI18n` before the first render. */
  initialLocale: LocaleCode;
  /** Namespaces that must be available for the current screen. */
  namespaces?: readonly Namespace[];
  /** Injectable loader (tests). */
  loader?: NamespaceLoader;
}

/**
 * Owns the active locale and performs race-safe switches.
 *
 * A switch loads the required resources **before** touching i18next, keeps the
 * previous language on failure, and only commits from the newest request (sequence
 * token). Going back to the current language while a switch is in flight cancels it.
 *
 * Must be rendered inside `I18nextProvider`.
 */
export function LocaleProvider({
  children,
  initialLocale,
  namespaces = STARTUP_NAMESPACES,
  loader = namespaceLoader,
}: LocaleProviderProps) {
  const { i18n } = useTranslation();
  const [locale, setLocaleState] = useState<LocaleCode>(initialLocale);
  const [isChanging, setIsChanging] = useState(false);
  const [error, setError] = useState<LocaleErrorCode | null>(null);
  const sequence = useRef(0);

  // `prepareI18n` already applied this before the first render; keeping it here
  // covers direct provider usage and keeps <html lang/dir> authoritative.
  useEffect(() => {
    applyDocumentLocale(initialLocale);
  }, [initialLocale]);

  const ensure = useCallback(
    (target: LocaleCode, required: readonly Namespace[]) =>
      ensureNamespaces({ i18n, locale: target, namespaces: required, loader }),
    [i18n, loader],
  );

  const setLocale = useCallback(
    async (next: LocaleCode) => {
      if (!isSupportedLocale(next)) {
        return; // registry allowlist
      }

      const isCurrent = next === locale;
      if (isCurrent && !isChanging) {
        return; // already active: no loading, no re-render
      }

      const token = sequence.current + 1;
      sequence.current = token;

      if (isCurrent) {
        // A switch is in flight and the user chose the language that is still
        // active: cancel it. i18next was never switched, so only local state changes.
        setIsChanging(false);
        setError(null);
        return;
      }

      setIsChanging(true);
      setError(null);

      try {
        await ensure(next, namespaces);
        if (sequence.current !== token) {
          return; // superseded: a newer request owns the outcome
        }

        await i18n.changeLanguage(next);
        if (sequence.current !== token) {
          return; // superseded while awaiting i18next
        }

        persistLocale(next);
        applyDocumentLocale(next);
        setLocaleState(next);
        setIsChanging(false);
      } catch {
        if (sequence.current !== token) {
          return; // a newer request owns the state
        }
        // Keep the previous locale, i18next language and <html lang/dir>.
        setError("language-load-failed");
        setIsChanging(false);
      }
    },
    [ensure, i18n, isChanging, locale, namespaces],
  );

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      isChanging,
      error,
      setLocale,
      ensureNamespaces: (required) => ensure(locale, required),
    }),
    [ensure, error, isChanging, locale, setLocale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

/** Access the locale state. Must be used inside a {@link LocaleProvider}. */
export function useLocale(): LocaleContextValue {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error("useLocale must be used within a LocaleProvider");
  }
  return context;
}
