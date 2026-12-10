#!/usr/bin/env node
/*
 * CodePilot Academy — design token CSS generator & drift check.
 *
 * Reads the single source of truth (`src/design-tokens/tokens.ts`) and writes
 * `src/design-tokens/tokens.generated.css` as a deterministic `:root` + dark-theme
 * block of `--cp-*` custom properties.
 *
 * Usage:
 *   node scripts/generate-css-tokens.mjs           # (re)generate the CSS
 *   node scripts/generate-css-tokens.mjs --check    # fail if the CSS is out of date
 *
 * Runs on Node >= 24, which strips TypeScript types natively (no build step).
 * Manual edits to the generated file are detected by `--check` and by CI.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { darkTokens, globalTokens, lightTokens } from "../src/design-tokens/tokens.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..");
const TARGET = join(ROOT, "src", "design-tokens", "tokens.generated.css");
const PREFIX = "--cp-";

const toDeclarations = (tokens) =>
  Object.entries(tokens)
    .map(([name, value]) => `  ${PREFIX}${name}: ${value};`)
    .join("\n");

const render = () =>
  [
    "/* AUTO-GENERATED FILE — DO NOT EDIT BY HAND. */",
    "/* Source: src/design-tokens/tokens.ts | Generator: scripts/generate-css-tokens.mjs */",
    "",
    ":root {",
    "  color-scheme: light;",
    "",
    "  /* base tokens (typography, spacing, radius, shadow, motion, z-index, layout) */",
    toDeclarations(globalTokens),
    "",
    "  /* semantic colors — light */",
    toDeclarations(lightTokens),
    "}",
    "",
    ':root[data-theme="dark"] {',
    "  color-scheme: dark;",
    "",
    "  /* semantic colors — dark */",
    toDeclarations(darkTokens),
    "}",
    "",
  ].join("\n");

const normalize = (text) => text.replace(/\r\n/g, "\n");
const output = normalize(render());
const count = Object.keys(globalTokens).length + Object.keys(lightTokens).length + Object.keys(darkTokens).length;

if (process.argv.includes("--check")) {
  const current = existsSync(TARGET) ? normalize(readFileSync(TARGET, "utf8")) : "";
  if (current !== output) {
    console.error("Design token drift detected: src/design-tokens/tokens.generated.css is out of date.");
    console.error("Fix: run `npm run tokens:build` (and commit the regenerated file).");
    process.exit(1);
  }
  console.log(`Token drift check OK: tokens.generated.css matches tokens.ts (${count} tokens).`);
  process.exit(0);
}

writeFileSync(TARGET, output, "utf8");
console.log(`Wrote src/design-tokens/tokens.generated.css (${count} tokens).`);
