import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach } from "vitest";

// jsdom's document has no `lang`; axe (and real assistive tech) expect one.
beforeEach(() => {
  document.documentElement.setAttribute("lang", "en");
});

// Testing Library's automatic cleanup only runs with global test APIs enabled, so
// it is wired explicitly here.
afterEach(() => {
  cleanup();
});
