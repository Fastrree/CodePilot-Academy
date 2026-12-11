import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type i18n as I18nInstance } from "i18next";
import type { ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import { beforeEach, describe, expect, it } from "vitest";
import { LOCALE_STORAGE_KEY, LocaleProvider, type NamespaceLoader, type ResourceModule } from "../i18n";
import trApp from "../i18n/locales/tr/app.json";
import trCommon from "../i18n/locales/tr/common.json";
import { createTestI18n } from "../test/app-i18n";
import { expectNoA11yViolations } from "../test/axe";
import { deferred, type Deferred } from "../test/deferred";
import { ThemeProvider, ThemeToggle } from "../theme";
import { THEME_STORAGE_KEY } from "../theme/theme";
import { LanguageSwitcher } from "./LanguageSwitcher";

/** Loader whose loads stay pending until the test settles them. */
function gatedLoader() {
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
    resolve: (key: string, value: ResourceModule) => latest(key)?.resolve(value),
    reject: (key: string) => latest(key)?.reject(new Error(`failed to load ${key}`)),
  };
}

function providers(i18n: I18nInstance, loader: NamespaceLoader, children: ReactNode, theme = "light") {
  return (
    <I18nextProvider i18n={i18n}>
      <ThemeProvider initialMode={theme === "dark" ? "dark" : "light"}>
        <LocaleProvider initialLocale="en" namespaces={["common", "app"]} loader={loader}>
          {children}
        </LocaleProvider>
      </ThemeProvider>
    </I18nextProvider>
  );
}

/** The switcher is the only combobox in these compositions (its label is localized). */
function localeSelect(): HTMLSelectElement {
  return screen.getByRole("combobox") as HTMLSelectElement;
}

const FAILURE_TEXT = "The selected language could not be loaded. Please try again.";

describe("LanguageSwitcher", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute("lang");
    document.documentElement.removeAttribute("data-theme");
  });

  it("shows the active locale and every language in its own name", () => {
    const { loader } = gatedLoader();

    render(providers(createTestI18n("en"), loader, <LanguageSwitcher />));

    expect(localeSelect().value).toBe("en");
    expect(Array.from(localeSelect().options).map((option) => option.text)).toEqual(["English", "Türkçe"]);
  });

  it("switches to Turkish and commits the explicit preference", async () => {
    const user = userEvent.setup();
    const { loader, calls, resolve } = gatedLoader();
    const i18n = createTestI18n("en");

    render(providers(i18n, loader, <LanguageSwitcher />));

    await user.selectOptions(localeSelect(), "tr");
    expect(calls).toEqual(["tr/common", "tr/app"]);

    await act(async () => {
      resolve("tr/common", trCommon);
      resolve("tr/app", trApp);
      await new Promise((resolveTimeout) => setTimeout(resolveTimeout, 0));
    });

    expect(localeSelect().value).toBe("tr");
    expect(i18n.language).toBe("tr");
    expect(document.documentElement.lang).toBe("tr");
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("tr");
    // The switcher's own label and the announcement follow the new language.
    expect(screen.getByRole("combobox", { name: "Dil" })).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("Dil Türkçe olarak değiştirildi");
  });

  it("switches back to English", async () => {
    const user = userEvent.setup();
    const { loader, resolve } = gatedLoader();
    const i18n = createTestI18n("en");

    render(providers(i18n, loader, <LanguageSwitcher />));

    await user.selectOptions(localeSelect(), "tr");
    await act(async () => {
      resolve("tr/common", trCommon);
      resolve("tr/app", trApp);
      await new Promise((resolveTimeout) => setTimeout(resolveTimeout, 0));
    });
    expect(localeSelect().value).toBe("tr");

    await user.selectOptions(localeSelect(), "en");
    await act(async () => {
      await new Promise((resolveTimeout) => setTimeout(resolveTimeout, 0));
    });

    expect(localeSelect().value).toBe("en");
    expect(i18n.language).toBe("en");
    expect(document.documentElement.lang).toBe("en");
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("en");
    expect(screen.getByRole("status").textContent).toBe("Language changed to English");
  });

  it("stays consistent while the switch is loading", async () => {
    const user = userEvent.setup();
    const { loader } = gatedLoader();

    render(providers(createTestI18n("en"), loader, <LanguageSwitcher />));

    await user.selectOptions(localeSelect(), "tr");

    const control = localeSelect();
    expect(control.value).toBe("en"); // the active locale is still English
    expect(control.disabled).toBe(true);
    expect(control.getAttribute("aria-busy")).toBe("true");
  });

  it("keeps the previous locale and reports the failure when loading fails", async () => {
    const user = userEvent.setup();
    const { loader, reject } = gatedLoader();
    const i18n = createTestI18n("en");

    const { container } = render(providers(i18n, loader, <LanguageSwitcher />));

    await user.selectOptions(localeSelect(), "tr");
    await act(async () => {
      reject("tr/common");
      reject("tr/app");
      await new Promise((resolveTimeout) => setTimeout(resolveTimeout, 0));
    });

    expect(localeSelect().value).toBe("en");
    expect(i18n.language).toBe("en");
    expect(document.documentElement.lang).toBe("en");
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBeNull();
    expect(screen.getByText(FAILURE_TEXT)).toBeTruthy();
    expect(localeSelect().disabled).toBe(false);
    await expectNoA11yViolations(container);
  });

  it("allows a retry after a failure", async () => {
    const user = userEvent.setup();
    const { loader, reject, resolve } = gatedLoader();

    render(providers(createTestI18n("en"), loader, <LanguageSwitcher />));

    await user.selectOptions(localeSelect(), "tr");
    await act(async () => {
      reject("tr/common");
      reject("tr/app");
      await new Promise((resolveTimeout) => setTimeout(resolveTimeout, 0));
    });
    expect(localeSelect().value).toBe("en");

    await user.selectOptions(localeSelect(), "tr");
    await act(async () => {
      resolve("tr/common", trCommon);
      resolve("tr/app", trApp);
      await new Promise((resolveTimeout) => setTimeout(resolveTimeout, 0));
    });

    expect(localeSelect().value).toBe("tr");
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("tr");
    expect(screen.queryByText(FAILURE_TEXT)).toBeNull();
  });

  it("is labelled, focusable and operable from the keyboard", async () => {
    const user = userEvent.setup();
    const { loader } = gatedLoader();

    render(providers(createTestI18n("en"), loader, <LanguageSwitcher />));

    const control = screen.getByRole("combobox", { name: "Language" });
    control.focus();
    expect(document.activeElement).toBe(control);

    // The native dropdown is drawn by the platform; selecting an option is the
    // supported programmatic equivalent of the keyboard interaction.
    await user.selectOptions(control, "tr");
    expect(control.getAttribute("aria-busy")).toBe("true");
  });

  it("does not disturb the theme when the language changes", async () => {
    const user = userEvent.setup();
    const { loader, resolve } = gatedLoader();

    render(providers(createTestI18n("en"), loader, <LanguageSwitcher />, "dark"));
    expect(document.documentElement.dataset.theme).toBe("dark");

    await user.selectOptions(localeSelect(), "tr");
    await act(async () => {
      resolve("tr/common", trCommon);
      resolve("tr/app", trApp);
      await new Promise((resolveTimeout) => setTimeout(resolveTimeout, 0));
    });

    expect(localeSelect().value).toBe("tr");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it("keeps working after the theme is changed", async () => {
    const user = userEvent.setup();
    const { loader, resolve } = gatedLoader();

    render(
      providers(
        createTestI18n("en"),
        loader,
        <>
          <LanguageSwitcher />
          <ThemeToggle label="Theme" labels={{ light: "Light", dark: "Dark", system: "System" }} />
        </>,
      ),
    );

    await user.click(screen.getByRole("radio", { name: "Dark" }));
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localeSelect().value).toBe("en");

    await user.selectOptions(localeSelect(), "tr");
    await act(async () => {
      resolve("tr/common", trCommon);
      resolve("tr/app", trApp);
      await new Promise((resolveTimeout) => setTimeout(resolveTimeout, 0));
    });

    expect(localeSelect().value).toBe("tr");
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});
