#!/usr/bin/env node
/*
 * CodePilot Academy — OpenCode configuration & frontmatter validator.
 *
 * Encodes the constraints the project relies on from the official OpenCode v2.5.0
 * schema (https://opencode.ai/config.json) and the /docs/config, /docs/agents,
 * /docs/permissions and /docs/policies pages. It is intentionally dependency-free
 * so it can run offline in CI.
 *
 * Checks:
 *   opencode.jsonc: top-level keys, permissions rule shape, policies shape,
 *                   watcher.ignore type.
 *   .opencode/agents/*.md: description present (for discovery), valid `mode`,
 *                   `color` is hex or a theme color, permission rule shape, and
 *                   NO broadening rule (read/glob/grep/shell "*" -> allow) that
 *                   would override the project's global safety rules.
 *   .opencode/commands/*.md: description present; optional agent/subagent types.
 *   .opencode/skills/*\/SKILL.md: name + description present.
 *
 * Usage: node scripts/opencode/validate-config.mjs
 * Exit 1 on any issue.
 */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const OPENCODE = join(ROOT, ".opencode");

const issues = [];
const note = (path, msg) => issues.push(`${path}: ${msg}`);

// ---- JSONC strip (line + block comments, string-aware) ----
function stripJsonc(text) {
  let out = "";
  let inStr = false;
  let esc = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const n = text[i + 1];
    if (inStr) {
      out += c;
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') { inStr = true; out += c; continue; }
    if (c === "/" && n === "/") { while (i < text.length && text[i] !== "\n") i++; out += "\n"; continue; }
    if (c === "/" && n === "*") { i += 2; while (i < text.length && !(text[i] === "*" && text[i + 1] === "/")) i++; i++; continue; }
    out += c;
  }
  return out;
}

// ---- frontmatter ----
function getFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return m ? m[1] : null;
}
function frontmatterScalar(fm, key) {
  const m = fm.match(new RegExp("^" + key + ":\\s*(.+?)\\s*$", "m"));
  return m ? m[1].replace(/^"|"$/g, "") : undefined;
}
function parseYamlPermissions(fm) {
  const rules = [];
  let cur = null;
  for (const raw of fm.split(/\r?\n/)) {
    const a = raw.match(/^\s*-\s*action:\s*(\S+)/);
    if (a) { cur = { action: a[1] }; rules.push(cur); continue; }
    const r = raw.match(/^\s*resource:\s*"?([^"]+?)"?\s*$/);
    if (r && cur) { cur.resource = r[1]; continue; }
    const e = raw.match(/^\s*effect:\s*(\S+)/);
    if (e && cur) cur.effect = e[1];
  }
  return rules.filter((r) => r.action);
}

const PERM_EFFECTS = ["allow", "ask", "deny"];
const POLICY_EFFECTS = ["allow", "deny"];
const POLICY_ACTIONS = [
  "provider.use", "tool.use", "integration.connect", "integration.use",
  "mcp.use", "skill.use", "plugin.use", "websearch.use", "experimental.server.pair",
];
const THEME_COLORS = ["primary", "secondary", "accent", "success", "warning", "error", "info"];
const TOP_KEYS = [
  "$schema", "model", "default_agent", "permissions", "policies", "agents", "commands",
  "plugins", "providers", "mcp", "skills", "instructions", "references", "formatter",
  "lsp", "watcher", "tool_output", "websearch", "compaction", "warming", "media",
  "shell", "username", "snapshots", "update", "worktree", "experimental",
];
const BROADENING = ["read", "glob", "grep", "shell"];

// ---- validate opencode.jsonc ----
const cfgPath = join(ROOT, "opencode.jsonc");
let cfg = {};
if (!existsSync(cfgPath)) note("opencode.jsonc", "missing");
else {
  try {
    cfg = JSON.parse(stripJsonc(readFileSync(cfgPath, "utf8")));
  } catch (e) {
    note("opencode.jsonc", "invalid JSONC: " + e.message);
  }
  const rel = "opencode.jsonc";
  for (const k of Object.keys(cfg)) if (!TOP_KEYS.includes(k)) note(rel, `unknown top-level key '${k}'`);
  if (typeof cfg.default_agent !== "string") note(rel, "default_agent must be a string");
  (cfg.permissions || []).forEach((p, i) => {
    if (typeof p.action !== "string" || !p.action) note(rel, `permissions[${i}].action missing`);
    if (typeof p.resource !== "string" || !p.resource) note(rel, `permissions[${i}].resource missing`);
    if (!PERM_EFFECTS.includes(p.effect)) note(rel, `permissions[${i}].effect must be allow|ask|deny`);
  });
  (cfg.policies || []).forEach((p, i) => {
    if (!POLICY_ACTIONS.includes(p.action)) note(rel, `policies[${i}].action '${p.action}' not a known policy action`);
    if (typeof p.resource !== "string" || !p.resource) note(rel, `policies[${i}].resource missing`);
    if (!POLICY_EFFECTS.includes(p.effect)) note(rel, `policies[${i}].effect must be allow|deny`);
    if (p.action === "tool.use" && !/^[a-z0-9_*-]+:.+/.test(p.resource)) note(rel, `policies[${i}].resource must be '<action>:<value>'`);
  });
  if (cfg.watcher && !Array.isArray(cfg.watcher.ignore)) note(rel, "watcher.ignore must be an array");
}

// ---- agents ----
const agentsDir = join(OPENCODE, "agents");
const agentIds = new Set();
for (const f of readdirSync(agentsDir)) {
  if (!f.endsWith(".md")) continue;
  const path = `.opencode/agents/${f}`;
  const id = f.replace(/\.md$/, "");
  agentIds.add(id);
  const fm = getFrontmatter(readFileSync(join(agentsDir, f), "utf8"));
  if (!fm) { note(path, "missing frontmatter"); continue; }
  if (!frontmatterScalar(fm, "description")) note(path, "missing 'description' (agent will not be advertised to the model)");
  const mode = frontmatterScalar(fm, "mode");
  if (mode && !["primary", "subagent", "all"].includes(mode)) note(path, `invalid mode '${mode}'`);
  const color = frontmatterScalar(fm, "color");
  if (color && !/^#[0-9a-fA-F]{6}$/.test(color) && !THEME_COLORS.includes(color)) {
    note(path, `invalid color '${color}' (must be #RRGGBB or ${THEME_COLORS.join("|")})`);
  }
  for (const r of parseYamlPermissions(fm)) {
    if (!PERM_EFFECTS.includes(r.effect)) note(path, `permission rule effect '${r.effect}' invalid`);
    if (!r.resource) note(path, `permission rule for '${r.action}' missing resource`);
    if (BROADENING.includes(r.action) && r.resource === "*" && r.effect === "allow") {
      note(path, `broadening rule '${r.action} * allow' overrides global safety rules (forbidden)`);
    }
  }
}
if (cfg.default_agent && cfg.default_agent !== "*" && !agentIds.has(cfg.default_agent) &&
    !["build", "plan", "general", "explore"].includes(cfg.default_agent)) {
  note("opencode.jsonc", `default_agent '${cfg.default_agent}' does not match any agent`);
}

// ---- commands ----
const cmdDir = join(OPENCODE, "commands");
for (const f of readdirSync(cmdDir)) {
  if (!f.endsWith(".md")) continue;
  const path = `.opencode/commands/${f}`;
  const fm = getFrontmatter(readFileSync(join(cmdDir, f), "utf8"));
  if (!fm) { note(path, "missing frontmatter"); continue; }
  if (!frontmatterScalar(fm, "description")) note(path, "missing 'description'");
  const sub = frontmatterScalar(fm, "subagent");
  if (sub !== undefined && !["true", "false"].includes(String(sub))) note(path, `'subagent' must be boolean`);
}

// ---- skills ----
const skillsDir = join(OPENCODE, "skills");
function walkSkills(dir) {
  for (const e of readdirSync(dir)) {
    if (e === "node_modules" || e.startsWith(".")) continue;
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walkSkills(p);
    else if (e === "SKILL.md") {
      const path = p.replace(ROOT + "\\", "").replace(ROOT + "/", "").replace(/\\/g, "/");
      const fm = getFrontmatter(readFileSync(p, "utf8"));
      if (!fm) { note(path, "missing frontmatter"); continue; }
      if (!frontmatterScalar(fm, "name")) note(path, "missing 'name'");
      if (!frontmatterScalar(fm, "description")) note(path, "missing 'description' (skill will not be advertised)");
    }
  }
}
walkSkills(skillsDir);

// ---- report ----
const agentCount = readdirSync(agentsDir).filter((f) => f.endsWith(".md")).length;
const cmdCount = readdirSync(cmdDir).filter((f) => f.endsWith(".md")).length;
if (issues.length) {
  console.error(`OpenCode config validation FAILED (${issues.length} issue(s)):`);
  for (const i of issues) console.error("  - " + i);
  process.exit(1);
}
console.log(`OpenCode config validation OK: agents=${agentCount}, commands=${cmdCount}, permissions=${(cfg.permissions || []).length}, policies=${(cfg.policies || []).length}.`);
