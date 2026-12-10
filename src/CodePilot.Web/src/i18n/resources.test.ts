import { describe, expect, it } from "vitest";
import { addNamespaceResources, createI18n } from "./config";
import { createNamespaceLoader, type NamespaceLoader } from "./loader";
import enErrors from "./locales/en/errors.json";
import enForms from "./locales/en/forms.json";
import trApp from "./locales/tr/app.json";
import trCommon from "./locales/tr/common.json";
import trErrors from "./locales/tr/errors.json";
import trForms from "./locales/tr/forms.json";
import type { ResourceModule } from "./registry";
import { ensureNamespaces } from "./resources";

const modules: Record<string, ResourceModule> = {
  "tr/common": trCommon,
  "tr/app": trApp,
  "tr/forms": trForms,
  "tr/errors": trErrors,
  "en/forms": enForms,
  "en/errors": enErrors,
};

function countingLoader() {
  const calls: string[] = [];
  const loader = createNamespaceLoader((locale, namespace) => {
    const key = `${locale}/${namespace}`;
    const module = modules[key];
    return module
      ? async () => {
          calls.push(key);
          return module;
        }
      : undefined;
  });
  return { calls, loader };
}

describe("ensureNamespaces", () => {
  it("loads the requested locale and skips bundles already in the i18next store", async () => {
    const i18n = createI18n({ warnOnMissingKeys: false });
    const { calls, loader } = countingLoader();

    await ensureNamespaces({ i18n, locale: "tr", namespaces: ["common", "app"], loader });

    // en/common and en/app are eager, so only the Turkish bundles are fetched.
    expect(calls.sort()).toEqual(["tr/app", "tr/common"]);
    expect(i18n.hasResourceBundle("tr", "common")).toBe(true);

    await i18n.changeLanguage("tr");
    expect(i18n.t("common:theme.label")).toBe("Tema");
  });

  it("loads the fallback locale for namespaces that are not eager (en/forms, en/errors)", async () => {
    const i18n = createI18n({ warnOnMissingKeys: false });
    const { calls, loader } = countingLoader();

    await ensureNamespaces({ i18n, locale: "tr", namespaces: ["forms"], loader });

    expect(calls.sort()).toEqual(["en/forms", "tr/forms"]);
    expect(i18n.hasResourceBundle("en", "forms")).toBe(true);
  });

  it("shares one load between concurrent callers", async () => {
    const i18n = createI18n({ warnOnMissingKeys: false });
    const { calls, loader } = countingLoader();

    await Promise.all([
      ensureNamespaces({ i18n, locale: "tr", namespaces: ["forms"], loader }),
      ensureNamespaces({ i18n, locale: "tr", namespaces: ["forms"], loader }),
    ]);

    expect(calls.filter((key) => key === "tr/forms")).toHaveLength(1);
  });

  it("resolves a key missing from the target locale through the fallback locale", async () => {
    const i18n = createI18n({ warnOnMissingKeys: false });
    const { loader } = countingLoader();

    await ensureNamespaces({ i18n, locale: "en", namespaces: ["errors"], loader });
    // Simulate a partial translation: only some keys exist for Turkish.
    addNamespaceResources(i18n, "tr", "errors", { unexpected: "TR-only" });
    await i18n.changeLanguage("tr");

    expect(i18n.t("errors:unexpected")).toBe("TR-only");
    expect(i18n.t("errors:notFound")).toBe(enErrors.notFound);
  });

  it("allows a retry after a failed load", async () => {
    const i18n = createI18n({ warnOnMissingKeys: false });
    let attempt = 0;
    const loader: NamespaceLoader = {
      loadNamespace: async () => {
        attempt += 1;
        if (attempt === 1) {
          throw new Error("chunk failed");
        }
        return trForms;
      },
      loadNamespaces: async () => undefined,
      clearCache: () => undefined,
    };

    await expect(ensureNamespaces({ i18n, locale: "tr", namespaces: ["forms"], loader })).rejects.toThrow(
      "chunk failed",
    );
    await expect(ensureNamespaces({ i18n, locale: "tr", namespaces: ["forms"], loader })).resolves.toBeUndefined();

    expect(i18n.hasResourceBundle("tr", "forms")).toBe(true);
  });
});
