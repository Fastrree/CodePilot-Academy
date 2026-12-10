import { describe, expect, it, vi } from "vitest";
import { createNamespaceLoader, namespaceLoader } from "./loader";
import trCommon from "./locales/tr/common.json";
import type { ResourceModule } from "./registry";

describe("namespace loader", () => {
  it("loads, memoizes and returns the parsed module", async () => {
    const loader = vi.fn(async () => ({ slogan: "x" }) as ResourceModule);
    const namespaces = createNamespaceLoader(
      (locale, ns) => (locale === "en" && ns === "app" ? loader : undefined),
      "en",
    );

    const first = await namespaces.loadNamespace("en", "app");
    const second = await namespaces.loadNamespace("en", "app");

    expect(first).toEqual({ slogan: "x" });
    expect(second).toBe(first);
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it("falls back to the fallback locale when the pair is not registered", async () => {
    const fallbackLoader = vi.fn(async () => ({ from: "en" }) as ResourceModule);
    const namespaces = createNamespaceLoader(
      (locale, ns) => (locale === "en" && ns === "forms" ? fallbackLoader : undefined),
      "en",
    );

    await expect(namespaces.loadNamespace("tr", "forms")).resolves.toEqual({ from: "en" });
    expect(fallbackLoader).toHaveBeenCalledTimes(1);
  });

  it("resolves to an empty object when nothing is registered", async () => {
    const namespaces = createNamespaceLoader(() => undefined, "en");

    await expect(namespaces.loadNamespace("tr", "errors")).resolves.toEqual({});
  });

  it("propagates a load failure and allows a retry", async () => {
    const loader = vi
      .fn()
      .mockRejectedValueOnce(new Error("chunk failed"))
      .mockResolvedValueOnce({ ok: true } as ResourceModule);
    const namespaces = createNamespaceLoader(
      (locale, ns) => (locale === "tr" && ns === "common" ? loader : undefined),
      "en",
    );

    await expect(namespaces.loadNamespace("tr", "common")).rejects.toThrow("chunk failed");
    await expect(namespaces.loadNamespace("tr", "common")).resolves.toEqual({ ok: true });
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it("loads several namespaces", async () => {
    const namespaces = createNamespaceLoader(
      (locale, ns) => (locale === "tr" ? async () => ({ ns }) as ResourceModule : undefined),
      "en",
    );

    await expect(namespaces.loadNamespaces("tr", ["common", "forms"])).resolves.toBeUndefined();
    await expect(namespaces.loadNamespace("tr", "forms")).resolves.toEqual({ ns: "forms" });
  });

  it("loads the real registry resources", async () => {
    await expect(namespaceLoader.loadNamespace("tr", "common")).resolves.toEqual(trCommon);
    await expect(namespaceLoader.loadNamespace("en", "app")).resolves.toHaveProperty(
      "slogan",
      "Learn. Build. Master.",
    );
  });
});
