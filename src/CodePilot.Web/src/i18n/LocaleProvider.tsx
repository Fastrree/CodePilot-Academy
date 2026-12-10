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
  // Decisions must not depend on render-scoped state: two calls in the same tick
  // (e.g. tr then en before React re-renders) have to respect "last request wins".
  const localeRef = useRef<LocaleCode>(initialLocale);
  const inFlightRef = useRef(false);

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

  /**
   * Applies a language to i18next. `changeLanguage` mutates i18next's global language
   * synchronously at call time (verified for 27.2.11), so this is only called for the
   * newest request or to re-assert the active locale. Best-effort: the caller decides
   * what the outcome means.
   */
  const assertLanguage = useCallback(
    async (target: LocaleCode) => {
      try {
        await i18n.changeLanguage(target);
      } catch {
        /* best-effort assertion of the active language */
      }
    },
    [i18n],
  );

  const setLocale = useCallback(
    async (next: LocaleCode) => {
      if (!isSupportedLocale(next)) {
        return; // registry allowlist
      }

      const isCurrent = next === localeRef.current;
      if (isCurrent && !inFlightRef.current) {
        return; // already active and nothing pending: no loading, no re-render
      }

      const token = sequence.current + 1;
      sequence.current = token;

      if (isCurrent) {
        // A switch is in flight and the user chose the language that is still active:
        // cancel it. i18next's language must be re-asserted here because the
        // superseded request may already have flipped its global language *before*
        // its own token check (changeLanguage mutates state at call time).
        inFlightRef.current = false;
        setError(null);
        await assertLanguage(localeRef.current);
        if (sequence.current !== token) {
          return; // a newer request took over
        }
        persistLocale(localeRef.current);
        applyDocumentLocale(localeRef.current);
        setIsChanging(false);
        return;
      }

      inFlightRef.current = true;
      setIsChanging(true);
      setError(null);

      try {
        await ensure(next, namespaces);
        if (sequence.current !== token) {
          return; // superseded: a newer request owns the outcome
        }

        await assertLanguage(next);
        if (sequence.current !== token) {
          return; // superseded while awaiting i18next
        }

        localeRef.current = next;
        inFlightRef.current = false;
        persistLocale(next);
        applyDocumentLocale(next);
        setIsChanging(false);
        setLocaleState(next);
      } catch {
        if (sequence.current !== token) {
          return; // a newer request owns the state
        }
        // Keep the previous locale, state and <html lang/dir>. No language re-assert
        // is needed with the current two locales: a superseded request only reaches
        // `changeLanguage` *after* its resources loaded, so the newest request cannot
        // fail while loading the same target. Revisit when a third locale is added
        // (a newer switch to a different, not-yet-loaded locale could then fail while
        // a stale flip is still in effect).
        inFlightRef.current = false;
        setError("language-load-failed");
        setIsChanging(false);
      }
    },
    [assertLanguage, ensure, namespaces],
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
