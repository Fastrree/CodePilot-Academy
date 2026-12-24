# OpenCode Setup

**Last updated:** 2026-12-25
**Verified against:** OpenCode **v2.5.0**
**Source of truth:** <https://opencode.ai/docs/> and the published schema
<https://opencode.ai/config.json>

This documents the project-specific OpenCode configuration. It never overwrites
user-global settings.

---

## 1. Configuration

Project configuration lives in **`opencode.jsonc`** at the repository root
(OpenCode also accepts `.opencode/opencode.json(c)`). The file starts with:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
}
```

**Precedence** (lowest → highest) relevant here: global `~/.config/opencode/…`,
then project `opencode.jsonc`. A direct `opencode.jsonc` and a
`.opencode/opencode.jsonc` may both exist; the `.opencode` one wins. This project
uses a single root `opencode.jsonc`.

**Fields used (all verified against v2.5.0):**

| Field | Purpose |
|---|---|
| `$schema` | Editor validation/autocomplete |
| `default_agent` | Primary agent (`lead`) |
| `permissions` | Ordered allow/ask/deny rules (see §4) |
| `watcher.ignore` | Exclude noisy directories from context |
| `mcp.servers` | MCP servers (commented until enabled) |

Do not use deprecated V1 fields (`permission`, `bash`, `task`, `temperature`,
`tools`, `maxSteps`).

## 2. Agents

Agents live in `.opencode/agents/<name>.md`. The frontmatter accepts `description`,
`mode` (`primary`/`subagent`/`all`), `model`, `permissions` (ordered rules),
`steps`, `hidden`, `color`, `disabled`, `name`; the Markdown body is the system
prompt.

The project defines: `lead` (primary) plus subagents `architect`, `backend`,
`frontend`, `database`, `ai-engineer`, `security` (**read-only**), `qa`,
`education`.

## 3. Commands and skills

- Commands: `.opencode/commands/<name>.md`; body is the prompt template with
  `$ARGUMENTS`/`$1`. Project commands: `review`, `test`, `security-audit`,
  `phase-check`, `adr-new`.
- Skills: `.opencode/skills/<id>/SKILL.md` with `name`/`description` frontmatter.
  Skills are listed by ID/name/description only; bodies load on demand via the
  `skill` tool. Project skills: see `SKILLS_CATALOG.md`.

## 4. Permissions

`permissions` is an ordered array; the **last matching rule wins**, so broad rules
come first and exceptions after. Effects: `allow` / `ask` / `deny`. When no rule
matches, OpenCode asks.

The project policy (see `opencode.jsonc` for the full list): routine
read/edit/build/test allowed. During the owner-approved autonomous development
mission (2026-12-25) `shell` and `external_directory` are allowed so the agent can
run builds, tests, migrations, local PostgreSQL/browser verification, commits and
`origin/main` pushes without interactive approval; `.env` reads still ask and
hard policies deny force-push, DROP DATABASE, `git reset --hard`, `git clean -f`
and reading `secrets/**`. Revert the broad `shell`/`external_directory` allows if
continuous autonomy is no longer wanted.

## 5. MCP servers

MCP is configured under `mcp.servers`. **No server is enabled at Phase 0.** Add
servers with the official CLI (preserves unrelated config) and verify:

```sh
# Remote servers (OAuth): add, then sign in via the client
opencode mcp add context7 --global --url <official-context7-url>
opencode mcp add github --global --url <official-github-mcp-url>
opencode mcp list        # confirm status

# Local server example (Playwright)
opencode mcp add playwright --global
```

Client sign-in for a server that needs auth: open `/mcps`, select it, sign in.
Until status confirms **connected**, treat the server as unavailable. For
header-based auth use `{env:MCP_API_KEY}`, never an inline secret.

Do **not** enable filesystem/terminal MCPs (OpenCode's built-in tools cover
them), multiple similar browser servers, or any production DB/ Docker-control
server.

## 6. Verification

1. `opencode --version` → v2.5.0+.
2. Parse `opencode.jsonc` (valid JSONC; matches schema).
3. `node scripts/opencode/validate-config.mjs` → config + every agent/command/skill
   frontmatter is valid, and no agent widens `read`/`glob`/`grep`/`shell` beyond
   the global rules.
4. Confirm agents/commands/skills are discovered (`opencode debug agents`).
5. After adding an MCP server, `opencode mcp list` shows it connected.
6. Record the result in this file's "Verification log" below.

### Verification log

| Date | Check | Result |
|---|---|---|
| 2026-12-09 | `opencode --version` | v2.5.0 |
| 2026-12-09 | `node scripts/opencode/validate-config.mjs` | OK — agents=9, commands=5, permissions=55, policies=9 |
| 2026-12-09 | `opencode debug agents` | agents loaded; effective permissions verified |
| 2026-12-09 | Agents/skills/commands discovered | see Phase 0 gate report |
| 2026-12-25 | `node scripts/opencode/validate-config.mjs` | OK — agents=9, commands=5, permissions=55, policies=11 (autonomous mission permissions) |

## 7. Troubleshooting

- **Config not applied:** confirm the file name/location and JSONC validity; the
  config reloads on save (`/reload` forces a full reload).
- **Skill missing:** check the ID (path-derived, case-sensitive), the `description`
  (skills without one are not advertised), and `opencode/autoinvoke`.
- **MCP tool unreliable:** record it here and prefer a CLI/CI workflow.
- **Service issues:** `opencode service status`; use `opencode --standalone` to
  isolate; log at `~/.local/share/opencode/log/`.
