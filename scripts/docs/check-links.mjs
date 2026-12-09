#!/usr/bin/env node
/*
 * CodePilot Academy — relative Markdown link checker.
 *
 * Walks the repository's Markdown files (excluding node_modules and .git),
 * extracts relative links, and verifies the target path exists. External
 * (http/https/mailto) links and pure in-page anchors are ignored.
 *
 * Usage: node scripts/docs/check-links.mjs
 * Exit 1 if any relative link target is missing.
 */
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..", "..");

const SKIP_DIRS = new Set(["node_modules", ".git", "bin", "obj", "dist", "coverage"]);
const files = [];

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) walk(full);
    else if (entry.toLowerCase().endsWith(".md")) files.push(full);
  }
}
walk(ROOT);

const linkRe = /\[[^\]]*\]\(([^)]+)\)/g;
const missing = [];

for (const file of files) {
  const text = readFileSync(file, "utf8");
  let m;
  while ((m = linkRe.exec(text)) !== null) {
    let target = m[1].trim();
    if (target.startsWith("<") && target.endsWith(">")) target = target.slice(1, -1);
    const hash = target.indexOf("#");
    if (hash >= 0) target = target.slice(0, hash);
    if (!target) continue;
    if (/^[a-z]+:\/\//i.test(target) || target.startsWith("mailto:")) continue;
    if (/^[a-z][a-z0-9+.-]*:/i.test(target)) continue;
    const targetPath = resolve(dirname(file), decodeURIComponent(target));
    if (!existsSync(targetPath)) {
      missing.push(`${file.replace(ROOT + "\\", "").replace(ROOT + "/", "")} -> ${m[1]}`);
    }
  }
}

if (missing.length) {
  console.error(`Broken relative links: ${missing.length}`);
  for (const x of missing) console.error("  - " + x);
  process.exit(1);
}
console.log(`Link check OK: ${files.length} Markdown files, 0 broken relative links.`);
