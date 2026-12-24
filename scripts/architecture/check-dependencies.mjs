#!/usr/bin/env node
/*
 * Architecture dependency check: module boundaries and cycles.
 *
 * Parses every .csproj under src/ and tests/, builds the project-reference graph,
 * and fails on:
 *   - any dependency cycle;
 *   - a module referencing the composition root (CodePilot.Api);
 *   - CodePilot.Identity referencing CodePilot.Database (would be a cycle).
 *
 * Usage: node scripts/architecture/check-dependencies.mjs
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, basename } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");

const MODULES = new Set([
  "CodePilot.AI",
  "CodePilot.Execution",
  "CodePilot.Database",
  "CodePilot.Identity",
  "CodePilot.Learning",
]);
const COMPOSITION_ROOT = "CodePilot.Api";

function findCsproj(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    if (["node_modules", "bin", "obj"].includes(entry) || entry.startsWith(".")) continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) findCsproj(full, acc);
    else if (entry.endsWith(".csproj")) acc.push(full);
  }
  return acc;
}

const projects = [...findCsproj(join(ROOT, "src")), ...findCsproj(join(ROOT, "tests"))];
const graph = {};
for (const file of projects) {
  const name = basename(file, ".csproj");
  const text = readFileSync(file, "utf8");
  graph[name] = [...text.matchAll(/<ProjectReference\s+Include="([^"]+)"/g)].map((m) => basename(m[1], ".csproj"));
}

const errors = [];

// 1. No cycles.
const WHITE = 0, GRAY = 1, BLACK = 2;
const color = {};
const stack = [];
function visit(node) {
  color[node] = GRAY;
  stack.push(node);
  for (const target of graph[node] || []) {
    if (color[target] === GRAY) errors.push(`Dependency cycle: ${[...stack, target].join(" -> ")}`);
    else if ((color[target] ?? WHITE) === WHITE) visit(target);
  }
  stack.pop();
  color[node] = BLACK;
}
for (const node of Object.keys(graph)) if ((color[node] ?? WHITE) === WHITE) visit(node);

// 2. Modules must not reference the composition root.
for (const mod of MODULES) {
  for (const target of graph[mod] || []) {
    if (target === COMPOSITION_ROOT) errors.push(`${mod} must not reference ${COMPOSITION_ROOT}`);
  }
}

// 3. Identity must not reference Database.
if ((graph["CodePilot.Identity"] || []).includes("CodePilot.Database")) {
  errors.push("CodePilot.Identity must not reference CodePilot.Database (cycle)");
}

console.log("Project dependency graph:");
for (const [name, refs] of Object.entries(graph).sort()) {
  console.log(`  ${name} -> ${refs.length ? refs.join(", ") : "(none)"}`);
}

if (errors.length) {
  console.error(`\nArchitecture dependency check FAILED (${errors.length} issue(s)):`);
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}
console.log("\nArchitecture dependency check OK: no cycles; module boundaries respected.");
