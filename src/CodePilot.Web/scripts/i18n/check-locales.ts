#!/usr/bin/env node
/*
 * CodePilot Academy — locale catalogue check (CI gate).
 *
 * Reads every locale/namespace JSON file declared by the catalogue and validates
 * them with `validateLocaleResources`. Adding a locale only widens the catalogue,
 * so the same checks apply to future languages automatically.
 *
 * Usage: npm run i18n:check   (exit code 1 on any issue)
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { FALLBACK_LOCALE, LOCALES, NAMESPACES } from "../../src/i18n/catalog.ts";
import { validateLocaleResources, type ValidationIssue } from "../../src/i18n/locale-validation.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const LOCALES_DIR = join(HERE, "..", "..", "src", "i18n", "locales");

const issues: ValidationIssue[] = [];
const resources: Record<string, Record<string, unknown> | undefined> = {};

for (const locale of LOCALES) {
  resources[locale.code] = {};
  for (const namespace of NAMESPACES) {
    const file = join(LOCALES_DIR, locale.code, `${namespace}.json`);
    if (!existsSync(file)) {
      continue; // reported by the validator as "missing namespace file"
    }
    try {
      resources[locale.code][namespace] = JSON.parse(readFileSync(file, "utf8")) as unknown;
    } catch (error) {
      issues.push({
        locale: locale.code,
        namespace,
        message: `invalid JSON: ${error instanceof Error ? error.message : String(error)}`,
      });
    }
  }
}

issues.push(
  ...validateLocaleResources({
    locales: LOCALES.map((locale) => locale.code),
    namespaces: [...NAMESPACES],
    fallbackLocale: FALLBACK_LOCALE,
    resources,
  }),
);

if (issues.length > 0) {
  console.error(`i18n check FAILED — ${issues.length} issue(s):`);
  for (const issue of issues) {
    const where = [issue.locale, issue.namespace, issue.key].filter(Boolean).join("/");
    console.error(`  - ${where}: ${issue.message}`);
  }
  process.exit(1);
}

const fileCount = LOCALES.length * NAMESPACES.length;
console.log(
  `i18n check OK: ${LOCALES.length} locale(s) x ${NAMESPACES.length} namespace(s) = ${fileCount} file(s); ` +
    "keys, placeholders and plural forms are valid.",
);
