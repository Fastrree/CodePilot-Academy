import { beforeEach, describe, expect, it } from "vitest";
import { SPLASH_ELEMENT_ID, removeSplash } from "./splash";

describe("splash", () => {
  beforeEach(() => {
    document.getElementById(SPLASH_ELEMENT_ID)?.remove();
  });

  it("uses the id declared in index.html", () => {
    expect(SPLASH_ELEMENT_ID).toBe("app-splash");
  });

  it("removes the splash element", () => {
    const splash = document.createElement("div");
    splash.id = SPLASH_ELEMENT_ID;
    document.body.append(splash);

    removeSplash();

    expect(document.getElementById(SPLASH_ELEMENT_ID)).toBeNull();
  });

  it("is a no-op when the splash is absent", () => {
    expect(() => removeSplash()).not.toThrow();
  });
});
