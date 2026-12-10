import { act, renderHook } from "@testing-library/react";
import { type i18n as I18nInstance } from "i18next";
import type { ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { deferred, type Deferred } from "../test/deferred";
import type { LocaleCode, Namespace } from "./catalog";
import { createI18n } from "./config";
import type { NamespaceLoader } from "./loader";
import { LocaleProvider, useLocale } from "./LocaleProvider";
import trApp from "./locales/tr/app.json";
import trCommon from "./locales/tr/common.json";
import type { ResourceModule } from "./registry";
import { LOCALE_STORAGE_KEY } from "./storage";

/**
 * Third locale for this file only. The production catalogue stays `en` + `tr`; the
 * mock is what makes the ">= 3 locales" race reachable and testable without adding a
 * locale to the product (M3.9 keeps `en` + `tr` only).
 */
vi.mock("./catalog", () => ({
  LOCALES: [
    { code: "en", endonym: "English", dir: "ltr" },
    { code: "tr", endonym: "Türkçe", dir: "ltr" },
    { code: "fr", endonym: "Français", dir: "ltr" },
  ],
  NAMESPACES: ["common", "forms", "errors", "app"],
  DEFAULT_LOCALE: "en",
  FALLBACK_LOCALE: "en",
  LOCALE_CODES: ["en", "tr", "fr"],
}));

/** `fr` exists only in the mocked catalogue, so the type has to be widened here. */
const FR = "fr" as LocaleCode;
const NAMESPACES: readonly Namespace[] = ["common", "app"];

function multiLoader() {
  // One gate per actual load (like one chunk request). The 4a loader's own
  // memoisation is what de-duplicates concurrent loads; a retry is a new load.
  const gates = new Map<string, Array<Deferred<ResourceModule>>>();
  const calls: string[] = [];
  const loader: NamespaceLoader = {
    loadNamespace(locale, namespace) {
      const key = `${locale}/${namespace}`;
      calls.push(key);
      const gate = deferred<ResourceModule>();
      gates.set(key, [...(gates.get(key) ?? []), gate]);
      return gate.promise;
    },
    async loadNamespaces(locale, namespaces) {
      await Promise.all(namespaces.map((namespace) => loader.loadNamespace(locale, namespace)));
    },
    clearCache() {
      gates.clear();
    },
  };

  const latest = (key: string) => gates.get(key)?.at(-1);

  return {
    loader,
    calls,
    resolve: (key: string, value: ResourceModule = { marker: key }) => latest(key)?.resolve(value),
    reject: (key: string) => latest(key)?.reject(new Error(`failed to load ${key}`)),
  };
}

/**
 * Holds i18next's *first* changeLanguage so the caller's await stays pending while the
 * global language has already been mutated (real i18next behaviour). One-shot.
 */
function holdNextChangeLanguage(i18n: I18nInstance) {
  let hold = true;
  let release: (() => void) | undefined;
  const realChangeLanguage = i18n.changeLanguage.bind(i18n) as (lng: string) => Promise<unknown>;
  i18n.changeLanguage = (async (lng: string) => {
    const result = await realChangeLanguage(lng);
    if (hold) {
      hold = false;
      await new Promise<void>((resolve) => {
        release = resolve;
      });
    }
    return result;
  }) as unknown as typeof i18n.changeLanguage;

  return () => release?.();
}

function wrapper(i18n: I18nInstance, loader: NamespaceLoader) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <I18nextProvider i18n={i18n}>
        <LocaleProvider initialLocale="en" namespaces={NAMESPACES} loader={loader}>
          {children}
        </LocaleProvider>
      </I18nextProvider>
    );
  };
}

/**
 * Recreates the reported interleaving: A switches to `tr` and flips i18next's global
 * language, then B switches to `fr` and B's resource load fails before A completes.
 */
async function setupStaleFlipThenFailure() {
  const i18n = createI18n({ warnOnMissingKeys: false });
  const releaseA = holdNextChangeLanguage(i18n);
  const { loader, resolve, reject } = multiLoader();
  const { result } = renderHook(() => useLocale(), { wrapper: wrapper(i18n, loader) });

  let requestA!: Promise<void>;
  act(() => {
    requestA = result.current.setLocale("tr");
  });
  await act(async () => {
    resolve("tr/common", trCommon);
    resolve("tr/app", trApp);
    await new Promise((resolveTimeout) => setTimeout(resolveTimeout, 0));
  });

  // A is superseded-able but has already mutated i18next's global language.
  expect(i18n.language).toBe("tr");
  expect(result.current.locale).toBe("en");

  let requestB!: Promise<void>;
  act(() => {
    requestB = result.current.setLocale(FR);
  });
  await act(async () => {
    reject("fr/common");
    reject("fr/app");
    await requestB;
  });

  return { i18n, result, releaseA, requestA, resolve, reject };
}

describe("LocaleProvider with three locales", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute("lang");
    document.documentElement.removeAttribute("dir");
  });

  it("A: keeps i18next and the UI on the committed locale when the newer locale fails", async () => {
    const { i18n, result, releaseA, requestA } = await setupStaleFlipThenFailure();

    expect(result.current.locale).toBe("en");
    expect(result.current.error).toBe("language-load-failed");
    expect(result.current.isChanging).toBe(false);
    expect(i18n.language).toBe("en"); // the stale flip must not survive the failure
    expect(document.documentElement.lang).toBe("en");
    expect(document.documentElement.dir).toBe("ltr");
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBeNull();

    await act(async () => {
      releaseA();
      await requestA;
      await new Promise((resolveTimeout) => setTimeout(resolveTimeout, 0));
    });
  });

  it("B: stays consistent when the superseded request completes afterwards", async () => {
    const { i18n, result, releaseA, requestA } = await setupStaleFlipThenFailure();

    // A (older) now completes, after B already failed.
    await act(async () => {
      releaseA();
      await requestA;
      await new Promise((resolveTimeout) => setTimeout(resolveTimeout, 0));
    });

    expect(result.current.locale).toBe("en");
    expect(result.current.error).toBe("language-load-failed"); // error preserved
    expect(result.current.isChanging).toBe(false);
    expect(i18n.language).toBe("en"); // the late, superseded request must not win
    expect(document.documentElement.lang).toBe("en");
    expect(document.documentElement.dir).toBe("ltr");
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBeNull();
  });

  it("C: the failed locale can be retried successfully", async () => {
    const { i18n, result, releaseA, requestA, resolve } = await setupStaleFlipThenFailure();

    let retry!: Promise<void>;
    act(() => {
      retry = result.current.setLocale(FR);
    });
    await act(async () => {
      resolve("fr/common", { marker: "fr" });
      resolve("fr/app", { marker: "fr" });
      await retry;
    });

    expect(result.current.locale).toBe(FR);
    expect(result.current.error).toBeNull();
    expect(result.current.isChanging).toBe(false);
    expect(i18n.language).toBe(FR);
    expect(document.documentElement.lang).toBe(FR);
    expect(document.documentElement.dir).toBe("ltr");
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe(FR);

    await act(async () => {
      releaseA();
      await requestA;
    });
  });

  it("D: a later request for another locale still completes correctly", async () => {
    const { i18n, result, releaseA, requestA } = await setupStaleFlipThenFailure();

    // `tr` resources were already loaded by A, so this needs no further loading.
    let next!: Promise<void>;
    act(() => {
      next = result.current.setLocale("tr");
    });
    await act(async () => {
      await next;
    });

    expect(result.current.locale).toBe("tr");
    expect(result.current.error).toBeNull();
    expect(i18n.language).toBe("tr");
    expect(document.documentElement.lang).toBe("tr");
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("tr");

    // The still-pending older request must not override the committed one.
    await act(async () => {
      releaseA();
      await requestA;
      await new Promise((resolveTimeout) => setTimeout(resolveTimeout, 0));
    });

    expect(result.current.locale).toBe("tr");
    expect(i18n.language).toBe("tr");
    expect(document.documentElement.lang).toBe("tr");
  });
});
