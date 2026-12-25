import type { i18n as I18nInstance } from "i18next";
import { StrictMode, useEffect, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { I18nextProvider } from "react-i18next";
import { App } from "./App";
import { LocaleProvider, NAMESPACES, prepareI18n, removeSplash, type LocaleCode } from "./i18n";
import { ThemeProvider } from "./theme";
import "@fontsource-variable/space-grotesk/wght.css";
import "@fontsource-variable/manrope/wght.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "./styles/global.css";

const container = document.getElementById("root");
if (!container) {
  throw new Error("Root element #root was not found in index.html");
}

const root = createRoot(container);

// Development-only design system showcase (`?showcase`). `import.meta.env.DEV` is
// statically `false` in production builds, so this branch — and the lazily imported
// showcase module — is removed from the production bundle entirely.
const showShowcase =
  import.meta.env.DEV && new URLSearchParams(window.location.search).has("showcase");

/** Removes the language-neutral splash after the first React commit. */
function SplashRemover() {
  useEffect(() => {
    removeSplash();
  }, []);
  return null;
}

function renderApp(i18n: I18nInstance, locale: LocaleCode, content: ReactNode) {
  root.render(
    <StrictMode>
      <I18nextProvider i18n={i18n}>
        <ThemeProvider>
          <LocaleProvider initialLocale={locale} namespaces={NAMESPACES}>
            <SplashRemover />
            {content}
          </LocaleProvider>
        </ThemeProvider>
      </I18nextProvider>
    </StrictMode>,
  );
}

async function bootstrap() {
  // Detection and the first screen's namespaces are resolved *before* the first
  // render, so no wrong-language or half-translated frame is ever painted.
  const { i18n, locale } = await prepareI18n();

  if (showShowcase) {
    const { ShowcaseApp } = await import("./showcase/ShowcaseApp");
    renderApp(i18n, locale, <ShowcaseApp />);
  } else {
    renderApp(i18n, locale, <App />);
  }
}

void bootstrap();
