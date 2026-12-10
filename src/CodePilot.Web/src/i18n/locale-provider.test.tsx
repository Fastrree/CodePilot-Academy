import { act, render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type i18n as I18nInstance } from "i18next";
import { useState, type ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import { beforeEach, describe, expect, it } from "vitest";
import { deferred, type Deferred } from "../test/deferred";
import { ThemeProvider, type ThemeMode } from "../theme";
import { THEME_STORAGE_KEY } from "../theme/theme";
import type { LocaleCode, Namespace } from "./catalog";
import { createI18n } from "./config";
import { LocaleProvider, useLocale } from "./LocaleProvider";
import { type NamespaceLoader } from "./loader";
import enForms from "./locales/en/forms.json";
import trApp from "./locales/tr/app.json";
import trCommon from "./locales/tr/common.json";
import type { ResourceModule } from "./registry";
import { LOCALE_STORAGE_KEY } from "./storage";

const NAMESPACES: readonly Namespace[] = ["common", "app"];
const TR_MODULES: Record<string, ResourceModule> = { "tr/common": trCommon, "tr/app": trApp };

/** Loader whose loads stay pending until the test settles them. */
function gatedLoader(modules: Record<string, ResourceModule> = TR_MODULES) {
  const gates = new Map<string, Deferred<ResourceModule>>();
  const calls: string[] = [];
  const loader: NamespaceLoader = {
    loadNamespace(locale, namespace) {
      const key = `${locale}/${namespace}`;
      calls.push(key);
      let gate = gates.get(key);
      if (!gate) {
        gate = deferred<ResourceModule>();
        gates.set(key, gate);
      }
      return gate.promise;
    },
    async loadNamespaces(locale, namespaces) {
      await Promise.all(namespaces.map((namespace) => loader.loadNamespace(locale, namespace)));
    },
    clearCache() {
      gates.clear();
    },
  };

  const settle = (key: string, mode: "resolve" | "reject" = "resolve") => {
    const gate = gates.get(key);
    if (!gate) {
      throw new Error(`no pending load for ${key}`);
    }
    if (mode === "resolve") {
      gate.resolve(modules[key] ?? {});
    } else {
      gate.reject(new Error(`failed to load ${key}`));
    }
  };

  return { loader, calls, settle, settleAll: (keys: string[], mode: "resolve" | "reject" = "resolve") => keys.forEach((key) => settle(key, mode)) };
}

function wrapper(i18n: I18nInstance, loader: NamespaceLoader, initialLocale: LocaleCode = "en", theme: ThemeMode = "light") {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <I18nextProvider i18n={i18n}>
        <ThemeProvider initialMode={theme}>
          <LocaleProvider initialLocale={initialLocale} namespaces={NAMESPACES} loader={loader}>
            {children}
          </LocaleProvider>
        </ThemeProvider>
      </I18nextProvider>
    );
  };
}

function newInstance() {
  return createI18n({ warnOnMissingKeys: false });
}

describe("LocaleProvider", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute("lang");
    document.documentElement.removeAttribute("dir");
    document.documentElement.removeAttribute("data-theme");
  });

  it("starts with the given locale and syncs <html lang>", () => {
    const { loader } = gatedLoader();
    const { result } = renderHook(() => useLocale(), { wrapper: wrapper(newInstance(), loader) });

    expect(result.current.locale).toBe("en");
    expect(result.current.isChanging).toBe(false);
    expect(result.current.error).toBeNull();
    expect(document.documentElement.lang).toBe("en");
  });

  it("honours a browser-detected non-default initial locale", () => {
    const { loader } = gatedLoader();
    const { result } = renderHook(() => useLocale(), {
      wrapper: wrapper(newInstance(), loader, "tr"),
    });

    expect(result.current.locale).toBe("tr");
    expect(document.documentElement.lang).toBe("tr");
    expect(document.documentElement.dir).toBe("ltr");
  });

  it("switches en → tr once the resources are loaded, and persists the choice", async () => {
    const i18n = newInstance();
    const { loader, calls, settleAll } = gatedLoader();
    const { result } = renderHook(() => useLocale(), { wrapper: wrapper(i18n, loader) });

    let change!: Promise<void>;
    act(() => {
      change = result.current.setLocale("tr");
    });

    expect(result.current.isChanging).toBe(true);
    expect(calls).toEqual(["tr/common", "tr/app"]);

    await act(async () => {
      settleAll(["tr/common", "tr/app"]);
      await change;
    });

    expect(result.current.locale).toBe("tr");
    expect(result.current.isChanging).toBe(false);
    expect(result.current.error).toBeNull();
    expect(i18n.language).toBe("tr");
    expect(i18n.t("common:theme.label")).toBe("Tema");
    expect(document.documentElement.lang).toBe("tr");
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("tr");
  });

  it("switches tr → en using the already-bundled resources (no extra loads)", async () => {
    const i18n = newInstance();
    const { loader, calls } = gatedLoader();
    const { result } = renderHook(() => useLocale(), { wrapper: wrapper(i18n, loader, "tr") });

    await act(async () => {
      await result.current.setLocale("en");
    });

    expect(result.current.locale).toBe("en");
    expect(i18n.language).toBe("en");
    expect(calls).toEqual([]);
  });

  it("does nothing when asked for the active locale", async () => {
    const { loader, calls } = gatedLoader();
    const { result } = renderHook(() => useLocale(), { wrapper: wrapper(newInstance(), loader) });

    await act(async () => {
      await result.current.setLocale("en");
    });

    expect(calls).toEqual([]);
    expect(result.current.isChanging).toBe(false);
  });

  it("ignores locales that are not in the registry", async () => {
    const { loader, calls } = gatedLoader();
    const { result } = renderHook(() => useLocale(), { wrapper: wrapper(newInstance(), loader) });

    await act(async () => {
      await result.current.setLocale("de" as LocaleCode);
    });

    expect(result.current.locale).toBe("en");
    expect(calls).toEqual([]);
  });

  it("cancels a pending switch when the active language is chosen again (stale load cannot win)", async () => {
    const i18n = newInstance();
    const { loader, settleAll } = gatedLoader();
    const { result } = renderHook(() => useLocale(), { wrapper: wrapper(i18n, loader) });

    let staleChange!: Promise<void>;
    act(() => {
      staleChange = result.current.setLocale("tr");
    });
    expect(result.current.isChanging).toBe(true);

    await act(async () => {
      await result.current.setLocale("en");
    });
    expect(result.current.isChanging).toBe(false);
    expect(result.current.locale).toBe("en");

    // The superseded request completes late and must not override anything.
    await act(async () => {
      settleAll(["tr/common", "tr/app"]);
      await staleChange;
    });

    expect(result.current.locale).toBe("en");
    expect(i18n.language).toBe("en");
    expect(document.documentElement.lang).toBe("en");
    // Cancelling back to the active language is still an explicit choice, so it is
    // committed (and it re-asserts i18next in case the stale request had flipped it).
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("en");
  });

  it("commits only the newest request when two independent loads resolve out of order", async () => {
    const i18n = newInstance();
    const attempts: Array<Deferred<ResourceModule>> = [];
    const loader: NamespaceLoader = {
      loadNamespace() {
        const gate = deferred<ResourceModule>();
        attempts.push(gate);
        return gate.promise;
      },
      async loadNamespaces() {
        /* not used by ensureNamespaces */
      },
      clearCache() {
        /* no cache */
      },
    };
    const { result } = renderHook(() => useLocale(), { wrapper: wrapper(i18n, loader) });

    let first!: Promise<void>;
    let second!: Promise<void>;
    await act(async () => {
      first = result.current.setLocale("tr");
      second = result.current.setLocale("tr");
    });
    expect(attempts).toHaveLength(4); // two namespaces × two requests

    await act(async () => {
      attempts[2].resolve(trCommon);
      attempts[3].resolve(trApp);
      await second;
    });
    expect(result.current.locale).toBe("tr");

    await act(async () => {
      attempts[0].resolve(trCommon);
      attempts[1].resolve(trApp);
      await first;
    });

    expect(result.current.locale).toBe("tr");
    expect(i18n.language).toBe("tr");
    expect(document.documentElement.lang).toBe("tr");
  });

  it("keeps the previous locale and <html lang/dir> when loading fails", async () => {
    const i18n = newInstance();
    const { loader, settleAll } = gatedLoader();
    const { result } = renderHook(() => useLocale(), { wrapper: wrapper(i18n, loader) });

    let change!: Promise<void>;
    act(() => {
      change = result.current.setLocale("tr");
    });

    await act(async () => {
      settleAll(["tr/common", "tr/app"], "reject");
      await change;
    });

    expect(result.current.locale).toBe("en");
    expect(result.current.error).toBe("language-load-failed");
    expect(result.current.isChanging).toBe(false);
    expect(i18n.language).toBe("en");
    expect(document.documentElement.lang).toBe("en");
    expect(document.documentElement.dir).toBe("ltr");
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBeNull();
  });

  it("preserves component state across a language switch", async () => {
    const user = userEvent.setup();
    const { loader, settleAll } = gatedLoader();

    function NameField() {
      const [value, setValue] = useState("");
      const { locale, setLocale } = useLocale();
      return (
        <>
          <input aria-label="name" value={value} onChange={(event) => setValue(event.target.value)} />
          <button type="button" onClick={() => void setLocale("tr")}>
            switch
          </button>
          <span data-testid="active">{locale}</span>
        </>
      );
    }

    render(<NameField />, { wrapper: wrapper(newInstance(), loader) });

    await user.type(screen.getByLabelText("name"), "Ada");
    await user.click(screen.getByRole("button", { name: "switch" }));
    await act(async () => {
      settleAll(["tr/common", "tr/app"]);
    });

    expect((screen.getByLabelText("name") as HTMLInputElement).value).toBe("Ada");
    expect(screen.getByTestId("active").textContent).toBe("tr");
  });

  it("keeps the theme preference independent from the locale", async () => {
    const i18n = newInstance();
    const { loader, settleAll } = gatedLoader();
    const { result } = renderHook(() => useLocale(), {
      wrapper: wrapper(i18n, loader, "en", "dark"),
    });

    expect(document.documentElement.dataset.theme).toBe("dark");

    let change!: Promise<void>;
    act(() => {
      change = result.current.setLocale("tr");
    });
    await act(async () => {
      settleAll(["tr/common", "tr/app"]);
      await change;
    });

    expect(result.current.locale).toBe("tr");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("tr");
  });

  it("exposes ensureNamespaces so a screen can gate on its own namespaces", async () => {
    const i18n = newInstance();
    const { loader, calls, settle } = gatedLoader({ ...TR_MODULES, "en/forms": enForms });
    const { result } = renderHook(() => useLocale(), { wrapper: wrapper(i18n, loader) });

    let gate!: Promise<void>;
    act(() => {
      gate = result.current.ensureNamespaces(["forms"]);
    });
    expect(calls).toEqual(["en/forms"]);

    await act(async () => {
      settle("en/forms");
      await gate;
    });

    expect(i18n.hasResourceBundle("en", "forms")).toBe(true);
  });

  it("stays consistent when a stale tr switch finishes after the user has returned to en", async () => {
    const i18n = newInstance();
    const observed: string[] = [];
    i18n.on("languageChanging", (lng: string) => observed.push(lng));

    // Deterministic interleaving: hold changeLanguage's resolution so the global
    // language has already flipped (real i18next behaviour: the mutation happens at
    // call time) while the caller's await is still pending. One-shot, so later calls
    // pass straight through.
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

    const { loader, settleAll } = gatedLoader();
    const { result } = renderHook(() => useLocale(), { wrapper: wrapper(i18n, loader) });

    // A: switch to tr; it reaches the changeLanguage phase and is then held.
    let requestA!: Promise<void>;
    act(() => {
      requestA = result.current.setLocale("tr");
    });
    await act(async () => {
      settleAll(["tr/common", "tr/app"]);
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(observed).toContain("tr"); // A really reached the changeLanguage phase
    expect(i18n.language).toBe("tr"); // ...and already mutated the global language
    expect(result.current.locale).toBe("en"); // ...but has not committed the UI state yet

    // B: the user goes back to en while A is still finishing.
    let requestB!: Promise<void>;
    act(() => {
      requestB = result.current.setLocale("en");
    });
    await act(async () => {
      await requestB;
    });

    // Let A complete *after* B.
    await act(async () => {
      release?.();
      await requestA;
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(result.current.locale).toBe("en");
    expect(result.current.isChanging).toBe(false);
    expect(result.current.error).toBeNull();
    expect(i18n.language).toBe("en");
    expect(document.documentElement.lang).toBe("en");
    expect(document.documentElement.dir).toBe("ltr");
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("en");
  });

  it("never flips the global language when the pending switch is cancelled before it loads (reverse order)", async () => {
    const i18n = newInstance();
    const observed: string[] = [];
    i18n.on("languageChanging", (lng: string) => observed.push(lng));

    const { loader, settleAll } = gatedLoader();
    const { result } = renderHook(() => useLocale(), { wrapper: wrapper(i18n, loader) });

    let requestA!: Promise<void>;
    let requestB!: Promise<void>;
    act(() => {
      requestA = result.current.setLocale("tr"); // A: resources still pending
      requestB = result.current.setLocale("en"); // B: back to en before A loads
    });

    await act(async () => {
      settleAll(["tr/common", "tr/app"]);
      await requestA;
      await requestB;
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(observed).not.toContain("tr"); // A never reached the changeLanguage phase
    expect(result.current.locale).toBe("en");
    expect(i18n.language).toBe("en");
    expect(document.documentElement.lang).toBe("en");
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("en");
  });

});

/* Note: a "newest request fails while a stale flip is in effect" scenario is not
   reachable with the current two locales (a superseded request only reaches
   i18next after its resources loaded, so the newest request cannot fail while
   loading the same target). It is documented in LocaleProvider for the future. */
