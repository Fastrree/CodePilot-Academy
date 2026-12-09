#!/usr/bin/env node
/*
 * CodePilot Academy — checklist parser test.
 *
 * Verifies that EVERY item in the master checklist is parsed, including
 * digit-bearing domain codes such as A11Y. This is the regression test for the
 * "silent drop" bug that excluded all 10 accessibility items.
 *
 * Usage: node scripts/checklist/verify.mjs
 * Exit 1 on any failure.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { parseChecklist } from "./parse.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const MASTER = join(ROOT, "docs", "engineering", "MASTER-CHECKLIST.md");

const EXPECTED_ITEMS = 187;
const EXPECTED_DOMAINS = 16;

const { items, errors, rawCheckboxLines } = parseChecklist(readFileSync(MASTER, "utf8"));
const domains = [...new Set(items.map((i) => i.domain))].sort();
const ids = items.map((i) => i.id);

let fail = 0;
const check = (cond, msg) => {
  if (cond) console.log("ok   - " + msg);
  else { console.error("FAIL - " + msg); fail++; }
};

check(errors.length === 0, `parser produced no errors${errors.length ? ": " + JSON.stringify(errors) : ""}`);
check(items.length === EXPECTED_ITEMS, `parsed items == ${EXPECTED_ITEMS} (got ${items.length})`);
check(rawCheckboxLines === EXPECTED_ITEMS, `raw checkbox lines == ${EXPECTED_ITEMS} (got ${rawCheckboxLines})`);
check(domains.includes("A11Y"), "A11Y domain is present (digit-bearing code parsed)");
check(domains.length === EXPECTED_DOMAINS, `domain count == ${EXPECTED_DOMAINS} (got ${domains.length})`);
check(new Set(ids).size === ids.length, "all checklist IDs are unique");

console.log(`\nitems=${items.length} domains=${domains.length} [${domains.join(", ")}]`);
process.exit(fail ? 1 : 0);
