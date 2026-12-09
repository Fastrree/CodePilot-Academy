#!/usr/bin/env node
/*
 * CodePilot Academy — checklist status generator & consistency validator.
 *
 * Reads the canonical master checklist (human-authored) and a machine-readable
 * manifest (status/priority/phase/evidence), validates they are consistent, and
 * generates MASTER-CHECKLIST-STATUS.md.
 *
 * Usage:
 *   node scripts/checklist/generate-status.mjs           # generate the status file
 *   node scripts/checklist/generate-status.mjs --check    # validate only, exit 1 on error
 *
 * Consistency rules enforced:
 *   - every master Checklist ID is unique;
 *   - every manifest key exists in the master list (no orphans);
 *   - status is one of the allowed values;
 *   - 'Implemented' requires non-empty evidence;
 *   - 'N/A' requires a non-empty note;
 *   - priority is one of P0/P1/P2.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const MASTER = join(ROOT, "docs", "engineering", "MASTER-CHECKLIST.md");
const MANIFEST = join(ROOT, "docs", "engineering", "checklist.manifest.json");
const TARGET = join(ROOT, "docs", "engineering", "MASTER-CHECKLIST-STATUS.md");

const STATUSES = ["Implemented", "Partial", "Open", "Deferred", "N/A"];
const PRIORITIES = ["P0", "P1", "P2"];

const DOMAIN_DEFAULT = {
  GOV: { priority: "P0", phase: "Phase 0" },
  PRD: { priority: "P0", phase: "Phase 1" },
  ARCH: { priority: "P1", phase: "Phase 1" },
  FE: { priority: "P1", phase: "Phase 1" },
  BE: { priority: "P1", phase: "Phase 1" },
  DB: { priority: "P0", phase: "Phase 1" },
  CUR: { priority: "P1", phase: "Phase 2" },
  ASMT: { priority: "P1", phase: "Phase 3" },
  IDE: { priority: "P1", phase: "Phase 4" },
  EXEC: { priority: "P0", phase: "Phase 4" },
  AI: { priority: "P0", phase: "Phase 6" },
  AUTH: { priority: "P0", phase: "Phase 1" },
  TEST: { priority: "P0", phase: "Phase 1" },
  A11Y: { priority: "P1", phase: "Phase 1" },
  PERF: { priority: "P1", phase: "Phase 9" },
  OPS: { priority: "P1", phase: "Phase 1" },
};

const errors = [];
const master = readFileSync(MASTER, "utf8");
const lines = master.split(/\r?\n/);

const sectionRe = /^## \d+\.\s+(.+?)\s*\(`([A-Z]{2,5})`\)\s*$/;
const itemRe = /^- \[[ x]\] \*\*(CP-[A-Z]{2,5}-\d{3})\*\*\s+(.+?)\s*$/;

const items = [];
const seen = new Set();
let currentSection = null;

for (const line of lines) {
  const s = line.match(sectionRe);
  if (s) {
    currentSection = s[2];
    continue;
  }
  const m = line.match(itemRe);
  if (m) {
    const [, id, title] = m;
    if (seen.has(id)) errors.push(`Duplicate checklist ID: ${id}`);
    seen.add(id);
    items.push({ id, title, domain: id.split("-")[1], section: currentSection });
  }
}

if (items.length === 0) errors.push("No checklist items parsed from the master list.");

let manifest = { items: {} };
try {
  manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));
} catch (e) {
  errors.push(`Cannot read/parse manifest: ${e.message}`);
}

const manifestItems = manifest.items || {};
for (const [id, entry] of Object.entries(manifestItems)) {
  if (!seen.has(id)) errors.push(`Manifest entry not in master list (orphan): ${id}`);
  if (entry.status && !STATUSES.includes(entry.status)) {
    errors.push(`${id}: invalid status '${entry.status}'`);
  }
  if (entry.priority && !PRIORITIES.includes(entry.priority)) {
    errors.push(`${id}: invalid priority '${entry.priority}'`);
  }
  if (entry.status === "Implemented" && !(entry.evidence && entry.evidence.trim())) {
    errors.push(`${id}: 'Implemented' requires non-empty evidence`);
  }
  if (entry.status === "N/A" && !(entry.note && entry.note.trim())) {
    errors.push(`${id}: 'N/A' requires a non-empty note (justification)`);
  }
}

const rows = items.map((it) => {
  const def = DOMAIN_DEFAULT[it.domain] || { priority: "P2", phase: "unscheduled" };
  const man = manifestItems[it.id] || {};
  return {
    ...it,
    status: man.status || "Open",
    priority: man.priority || def.priority,
    phase: man.phase || def.phase,
    evidence: man.evidence || man.note || "",
  };
});

if (errors.length) {
  console.error("Checklist consistency check FAILED:");
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}

const counts = Object.fromEntries(STATUSES.map((s) => [s, rows.filter((r) => r.status === s).length]));
const p0 = rows.filter((r) => r.priority === "P0");
const p0Open = p0.filter((r) => r.status !== "Implemented");
const p1 = rows.filter((r) => r.priority === "P1");
const p1Open = p1.filter((r) => r.status !== "Implemented");

if (process.argv.includes("--check")) {
  console.log(`Checklist consistency OK: ${rows.length} items, ${Object.keys(manifestItems).length} manifest entries.`);
  console.log(`Counts: ${JSON.stringify(counts)}`);
  console.log(`P0 open: ${p0Open.length}/${p0.length}; P1 open: ${p1Open.length}/${p1.length}`);
  process.exit(0);
}

const icon = { Implemented: "✅", Partial: "◐", Open: "○", Deferred: "⏸", "N/A": "—" };
const out = [];
out.push("# Master Checklist — Status Matrix");
out.push("");
out.push("> **Generated file — do not edit by hand.** Produced from");
out.push("> [`MASTER-CHECKLIST.md`](MASTER-CHECKLIST.md) and");
out.push("> [`checklist.manifest.json`](checklist.manifest.json) by");
out.push("> `node scripts/checklist/generate-status.mjs`.");
out.push("");
out.push(`**Updated:** ${manifest.updated || new Date().toISOString().slice(0, 10)}`);
out.push("");
out.push("## Summary");
out.push("");
out.push("| Status | Count |");
out.push("|---|---:|");
for (const s of STATUSES) out.push(`| ${icon[s]} ${s} | ${counts[s]} |`);
out.push(`| **Total** | **${rows.length}** |`);
out.push("");
out.push(`- **P0:** ${p0.length} items — ${p0.length - p0Open.length} implemented, ${p0Open.length} open/partial.`);
out.push(`- **P1:** ${p1.length} items — ${p1.length - p1Open.length} implemented, ${p1Open.length} open/partial.`);
out.push("");
out.push("## P0 open items");
out.push("");
out.push("| ID | Item | Status | Phase | Evidence / note |");
out.push("|---|---|---|---|---|");
if (p0Open.length === 0) out.push("| — | *(none)* | — | — | — |");
for (const r of p0Open) out.push(`| ${r.id} | ${r.title} | ${icon[r.status]} ${r.status} | ${r.phase} | ${r.evidence.replace(/\|/g, "\\|")} |`);
out.push("");
out.push("## Full matrix");
out.push("");
out.push("| ID | Item | Priority | Status | Phase | Evidence / note |");
out.push("|---|---|---|---|---|---|");
for (const r of rows) out.push(`| ${r.id} | ${r.title} | ${r.priority} | ${icon[r.status]} ${r.status} | ${r.phase} | ${r.evidence.replace(/\|/g, "\\|")} |`);
out.push("");
out.push("## Notes");
out.push("");
out.push("- `Open` means required but not started; it is the default for product items before their phase.");
out.push("- `N/A` items are deliberately out of scope and carry a justification.");
out.push("- `Implemented` never means certified/compliant; it means verifiable evidence exists.");
out.push("");

writeFileSync(TARGET, out.join("\n"), "utf8");
console.log(`Wrote ${TARGET}`);
console.log(`Counts: ${JSON.stringify(counts)}`);
console.log(`P0 open: ${p0Open.length}/${p0.length}; P1 open: ${p1Open.length}/${p1.length}`);
