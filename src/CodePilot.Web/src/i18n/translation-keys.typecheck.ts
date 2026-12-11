/**
 * Compile-time contract for translation keys (see `config.ts` and `types.ts`).
 *
 * There are no runtime tests here on purpose: this file is type-checked by
 * `npm run typecheck` and by the production build, so using a namespace prefix for a
 * default-namespace key — or an unknown key — fails the build instead of silently
 * falling back to the key at runtime.
 */
import type { TFunction } from "i18next";

declare const t: TFunction;

export function translationKeyTypeChecks(): void {
  // Default-namespace keys (`common`) are written without a prefix.
  void t("theme.label");
  void t("language.changed", { language: "Türkçe" });

  // Every other namespace is selected through the options object.
  void t("slogan", { ns: "app" });
  void t("health.status", { ns: "app", status: "healthy", service: "CodePilot.Api" });
  void t("language.load", { ns: "errors" });

  // @ts-expect-error a default-namespace key must not carry its namespace prefix
  void t("common:theme.label");

  // @ts-expect-error unknown keys are rejected
  void t("theme.doesNotExist");
}
