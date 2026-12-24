/**
 * Compile-time translation keys.
 *
 * The English catalogs are the canonical key source: default-namespace keys are
 * written without a prefix (`t("theme.label")`) and other namespaces are selected
 * through the options object (`t("slogan", { ns: "app" })`), so a typo or a removed
 * key fails the build. Locale parity (every language defines the same
 * keys/placeholders/plural forms) is enforced by `npm run i18n:check` in CI and by
 * the catalogue tests.
 *
 * `typeof import(...)` is a type-only construct, so listing the resource files here
 * does not pull them into any bundle.
 */
declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: {
      common: typeof import("./locales/en/common.json");
      forms: typeof import("./locales/en/forms.json");
      errors: typeof import("./locales/en/errors.json");
      app: typeof import("./locales/en/app.json");
      auth: typeof import("./locales/en/auth.json");
      learning: typeof import("./locales/en/learning.json");
    };
  }
}

export {};
