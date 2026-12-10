import { describe, expect, it } from "vitest";
import { LOCALES, NAMESPACES } from "./catalog";
import { hasResource, registeredLocaleCodes, resolveResourceLoader } from "./registry";

describe("resource registry", () => {
  it("registers every locale x namespace pair", () => {
    for (const locale of LOCALES) {
      for (const namespace of NAMESPACES) {
        expect(hasResource(locale.code, namespace), `${locale.code}/${namespace}`).toBe(true);
      }
    }
  });

  it("reports the registered locale codes", () => {
    expect(registeredLocaleCodes()).toEqual(LOCALES.map((locale) => locale.code));
  });

  it("rejects pairs that are not registered (allowlist)", () => {
    expect(resolveResourceLoader("de", "common")).toBeUndefined();
    expect(resolveResourceLoader("tr", "nope")).toBeUndefined();
    expect(resolveResourceLoader("en", "common")).toBeTypeOf("function");
  });
});
