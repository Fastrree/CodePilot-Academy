# AI Development Environment

**Last updated:** 2026-12-09
**Related:** [`OPENCODE_SETUP.md`](OPENCODE_SETUP.md),
[`SECURITY_TOOLING.md`](SECURITY_TOOLING.md),
[`SKILLS_CATALOG.md`](SKILLS_CATALOG.md), [`../../AGENTS.md`](../../AGENTS.md)

This document is the umbrella description of how CodePilot Academy is developed
with AI: the model, the OpenCode configuration, the specialized agents, the
skills, the MCP integrations, and the permission model. It deliberately keeps the
toolset **small and task-oriented**.

> **Development AI ≠ runtime AI.** The development environment (OpenCode + MCP +
> subagents) is completely separate from the AI tutor shipped inside the product.
> Development credentials and permissions are never exposed to the runtime. The
> runtime uses its own provider abstraction, backend authorization, application
> tools, retrieval, and privacy controls (see `AGENTS.md` §11).

---

## 1. Model

- **Initial development model:** DeepSeek V4.1 Flash, driven through OpenCode.
- The model is not assumed to make every tool work correctly. Tool discovery,
  argument generation, execution, error handling, multi-step flows, long-context
  behavior, delegation, and summarization are **tested** rather than assumed.
- If an MCP tool is unreliable, the issue is recorded in `OPENCODE_SETUP.md` and a
  more reliable CLI or CI workflow is used instead.

## 2. Components

| Component | Location | Purpose | Status |
|---|---|---|---|
| OpenCode project config | `opencode.jsonc` | Permissions, default agent, watcher | Active |
| Constitution | `AGENTS.md` | Binding rules, Regression Guard, decision authority | Active |
| Agents | `.opencode/agents/` | Specialized subagents | Active (9) |
| Commands | `.opencode/commands/` | Reusable slash commands | Active (5) |
| Skills | `.opencode/skills/` | On-demand expertise | Active (6 core) |
| MCP servers | `opencode.jsonc` (commented) | Current docs, GitHub, browser | Not enabled yet (Phase 1) |

## 3. Agents

| Agent | Mode | Responsibility | Boundary |
|---|---|---|---|
| `lead` | primary | Coordinates, integrates, verifies | Full workflow; verifies subagent output |
| `architect` | subagent | Architecture decisions, trade-offs, ADRs | Analysis + ADRs; no product code |
| `backend` | subagent | C#/.NET/ASP.NET Core | Backend scope only |
| `frontend` | subagent | React/TypeScript | Frontend scope only |
| `database` | subagent | PostgreSQL/EF Core | Data layer only |
| `ai-engineer` | subagent | Provider abstraction, RAG, tools, eval | AI layer only |
| `security` | subagent | Security review | **Read-only** |
| `qa` | subagent | Tests + reproducible evidence | Does not modify source to pass tests |
| `education` | subagent | Curriculum + question quality | Technical correctness **and** pedagogy |

Do not run multiple agents that edit the same files in parallel.

## 4. Skills

The six core project skills are `architecture`, `dotnet-engineering`,
`react-frontend`, `database-design`, `security-review`, `testing-qa`. See
[`SKILLS_CATALOG.md`](SKILLS_CATALOG.md) for purpose and when to load, and
[`../engineering/SKILLS.md`](../engineering/SKILLS.md) for the inventory. Skills
are loaded on demand; they are not all injected into every conversation.

## 5. MCP integrations

Initial target integrations — **not enabled at Phase 0** (no product code yet):

| Server | Purpose | Introduction |
|---|---|---|
| Context7 | Current library/framework docs | Phase 1, when a real need exists |
| GitHub MCP | Repository, issues, PRs, Actions | Phase 1 |
| Playwright | Real browser/user-flow tests | Phase 1–4 (CLI + skill preferred to reduce context) |

Rules: use official installation and authentication; **verify after installation**;
never assume a server is connected because a config line exists. Prefer CLI/CI over
MCP when it is more reliable and consumes less context. See `OPENCODE_SETUP.md`.

## 6. Permissions (least privilege)

Defined in `opencode.jsonc`. Summary:

| Operation | Effect |
|---|---|
| Read/search/edit project files | allow |
| Run build/test/lint | allow |
| `git status/diff/log/show/branch/add/commit` | allow |
| `git push`, PR create/merge | ask |
| `rm` / `Remove-Item` | ask |
| `docker *`, external directories | ask |
| Read `*.env` | ask |
| Read `**/secrets/**` | deny |
| `git push --force`, `DROP DATABASE` | deny |

Approval is required (via the OpenCode permission prompt) for the `ask` actions.

## 7. Verification checklist

Run these to confirm the environment is discoverable and consistent:

- [ ] `opencode --version` → reports the expected version (v2.5.0 at setup).
- [ ] `opencode.jsonc` parses as valid JSONC and matches the official schema.
- [ ] Agents appear in the agent list (`/agents` or equivalent).
- [ ] Commands appear (`/review`, `/test`, `/security-audit`, `/phase-check`, `/adr-new`).
- [ ] Skills are discoverable (`@architecture`, `@security-review`, ...).
- [ ] `node scripts/checklist/generate-status.mjs --check` exits 0.
- [ ] After enabling MCP: `opencode mcp list` shows each server connected.

## 8. Known limitations (Phase 0)

- No MCP servers enabled yet; enabled and verified in Phase 1.
- CI currently runs documentation checks only; build/test gates arrive with code.
- Tool-compatibility testing for the model (discovery/args/execution) is performed
  incrementally as tools are introduced; results are recorded in `OPENCODE_SETUP.md`.
