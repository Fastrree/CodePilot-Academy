import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { ThemeProvider } from "./theme";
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

if (showShowcase) {
  void import("./showcase/ShowcaseApp").then(({ ShowcaseApp }) => {
    root.render(
      <StrictMode>
        <ThemeProvider>
          <ShowcaseApp />
        </ThemeProvider>
      </StrictMode>,
    );
  });
} else {
  root.render(
    <StrictMode>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </StrictMode>,
  );
}
