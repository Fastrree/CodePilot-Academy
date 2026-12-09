# Phase 0 Independent Audit — CodePilot Academy

**Date:** 2026-12-09
**Scope:** Phase 0 (repository, architecture & engineering-governance foundation)
**Method:** static review + executable checks + comparison against the official
OpenCode v2.5.0 schema/docs; an independent read-only `security` subagent pass was
also used.
**Status:** **PASS** (after remediation)

> The first audit returned **FAIL**. This report records the failures, the
> remediation, and the re-verification evidence. Claims are backed by commands run
> on the working tree; anything not verified is marked as such.

---

## 1. Verdict

**PASS.** The Phase 0 governance foundation is complete and internally
consistent, and the two blocking classes of defect found by the first audit — an
agent permission model that overrode the project's own safety rules, and a
checklist parser that silently dropped 10 items — are fixed and re-verified from
the running tool.

---

## 2. Findings and remediation

| ID | Severity | Finding | Remediation | Evidence |
|---|---|---|---|---|
| B-01 | High | Agent `read: * → allow` overrode the global secret deny/ask (secrets readable without prompt) | Removed the blanket `read/glob/grep` allows from all 8 agents; agents inherit global rules | `opencode debug agents`: `read('app/.env')=ask`, `read('secrets/prod.env')=ask` (policy → deny) |
| B-02 | High | Agent `shell: * → allow` overrode global `rm`/`docker` asks and the force-push deny | Removed blanket `shell` allows; agents inherit global shell rules | `opencode debug agents`: `rm`/`docker` → `ask` for every agent |
| B-03 | High | Global blanket `node/npx/npm/pnpm/dotnet * → allow` enabled arbitrary code execution | Replaced with concrete subcommands; `node *`, `npx *`, `npm install *`, `dotnet ef *` → `ask`; `node scripts/*`, `dotnet build/test`, `npm ci`/`test` → `allow` | `opencode.jsonc` (55 permissions); `debug agents`: `node -e` → `ask`, `node scripts/*` → `allow` |
| B-04 | High (correctness) | Checklist parser dropped all 10 `A11Y` items (reported 177 vs real 187) | Fixed ID/section regex to allow digit-bearing domains; added a completeness guard + test | `node scripts/checklist/verify.mjs` → 187 items, 16 domains incl. A11Y |
| B-05 | Medium | 8/9 agents used named `color` values (schema requires hex or a theme color) | Set valid hex colors; added color validation to CI | `node scripts/opencode/validate-config.mjs` → OK; `opencode debug agents` → agents load |
| B-06 | Medium | Secret deny order and force-push/DROP deny patterns were evadable | Added `policies` (`tool.use`) hard-denies that run after agent rules; `git push--force`/`-f`/`+`, `drop database`, `dropdb`, `dotnet ef database drop` | `opencode debug config` → 9 `tool.use` policies loaded |
| B-07 | Medium | Inaccurate claims: "Twenty-three skills", "0 invalid frontmatter", "pending run" | Corrected the docs; replaced the ad-hoc check with a real validator | `docs/engineering/SKILLS.md`, `docs/development/OPENCODE_SETUP.md` |
| B-09 | Low | Read-only `security` agent could launch subagents and used `find`/`rg` (exec risk) | Set `subagent → deny`; narrowed the shell allowlist (dropped `find`/`ls`/`cat` etc.) | `.opencode/agents/security.md`; validator OK |
| B-10 | Low | `git commit`/`git branch -D` were unrestricted | `git commit`, `git reset`, `git clean`, `git branch -D/-d/-m/-M` → `ask` | `opencode.jsonc` |
| B-11 | Low | CI actions on mutable tags; no least-privilege token | Added `permissions: contents: read` and `.github/dependabot.yml` | `.github/workflows/docs-check.yml`, `.github/dependabot.yml` |
| B-12 | Low/Info | No real schema/frontmatter validation in CI | Added `scripts/opencode/validate-config.mjs`, wired into CI | CI step "Validate OpenCode config & frontmatter" |

## 3. Independently verified (commands run)

| Check | Command | Result |
|---|---|---|
| Parser completeness | `node scripts/checklist/verify.mjs` | OK — 187 items, 16 domains, unique IDs |
| Checklist consistency | `node scripts/checklist/generate-status.mjs --check` | OK — 187 items |
| Config + frontmatter | `node scripts/opencode/validate-config.mjs` | OK — agents=9, commands=5, permissions=55, policies=9 |
| Config validity | JSONC parse | valid |
| Policies loaded | `opencode debug config` | 9 `tool.use` deny statements present |
| Effective permissions | `opencode debug agents` | no agent widens read/shell; destructive ops `ask`; secrets policy `deny` |
| Relative links | `node scripts/docs/check-links.mjs` | OK — 0 broken |
| Version | `opencode --version` | v2.5.0 |

## 4. Remaining / open (not blocking Phase 0)

- **B-08 (owner action):** the repository has **no `origin` remote**; the provided
  URL `https://github.com/Fastrree/CodePilot-Academy` returned **404** to an
  unauthenticated request. Confirm the correct URL / access, add the remote, and
  push. No URL or credential was invented.

## 5. Not verified (limits of this audit)

- **Runtime permission merge via a model tool-call.** The merge order and effective
  ruleset were verified with `opencode debug agents` (the server's own resolved
  configuration), not by driving a model to attempt a tool call. The design also
  avoids relying on override order, so it holds under the documented semantics.
- **`color` runtime effect.** Schema-invalid colors did not, in practice, stop
  agents from loading (`opencode debug agents` listed them); colors are now valid
  regardless.
- **MCP.** No MCP server is enabled; nothing to assess.

## 6. Recommendation

Phase 0 gate reads **PASS**; proceed to **Phase 1 — Core foundation**. Resolve
**B-08** (remote) at the owner's convenience; it does not block Phase 1.
