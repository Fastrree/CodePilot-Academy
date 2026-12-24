import { type i18n as I18nInstance } from "i18next";
import { useState, type ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import {
  LocaleProvider,
  NAMESPACES,
  addNamespaceResources,
  createI18n,
  type LocaleCode,
  type Namespace,
  type ResourceModule,
} from "../i18n";
import enApp from "../i18n/locales/en/app.json";
import enAuth from "../i18n/locales/en/auth.json";
import enCommon from "../i18n/locales/en/common.json";
import enErrors from "../i18n/locales/en/errors.json";
import enForms from "../i18n/locales/en/forms.json";
import enLearning from "../i18n/locales/en/learning.json";
import trApp from "../i18n/locales/tr/app.json";
import trAuth from "../i18n/locales/tr/auth.json";
import trCommon from "../i18n/locales/tr/common.json";
import trErrors from "../i18n/locales/tr/errors.json";
import trForms from "../i18n/locales/tr/forms.json";
import trLearning from "../i18n/locales/tr/learning.json";
import { ThemeProvider, type ThemeMode } from "../theme";

/** Test-only helper: a real i18next instance with one locale fully loaded. */
export function createTestI18n(locale: LocaleCode = "en"): I18nInstance {
  const i18n = createI18n({ warnOnMissingKeys: false });
  const bundles: Record<LocaleCode, Record<string, ResourceModule>> = {
    en: {
      common: enCommon,
      forms: enForms,
      errors: enErrors,
      app: enApp,
      auth: enAuth,
      learning: enLearning,
    },
    tr: {
      common: trCommon,
      forms: trForms,
      errors: trErrors,
      app: trApp,
      auth: trAuth,
      learning: trLearning,
    },
  };

  for (const [namespace, data] of Object.entries(bundles[locale])) {
    addNamespaceResources(i18n, locale, namespace as Namespace, data);
  }
  void i18n.changeLanguage(locale); // synchronous in effect (verified for i18next 27)

  return i18n;
}

export interface AppTestProvidersProps {
  children: ReactNode;
  locale?: LocaleCode;
  theme?: ThemeMode;
}

/** Provider tree used by app-layer component tests (i18n + locale + theme). */
export function AppTestProviders({ children, locale = "en", theme = "light" }: AppTestProvidersProps) {
  const [i18n] = useState(() => createTestI18n(locale));

  return (
    <I18nextProvider i18n={i18n}>
      <ThemeProvider initialMode={theme}>
        <LocaleProvider initialLocale={locale} namespaces={NAMESPACES}>
          {children}
        </LocaleProvider>
      </ThemeProvider>
    </I18nextProvider>
  );
}
