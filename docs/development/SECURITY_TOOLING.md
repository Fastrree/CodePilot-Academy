# Security Tooling

**Last updated:** 2026-12-09
**Related:** [`../engineering/QUALITY-GATES.md`](../engineering/QUALITY-GATES.md),
[`AI_DEVELOPMENT_ENVIRONMENT.md`](AI_DEVELOPMENT_ENVIRONMENT.md)

Security tooling for CodePilot Academy. The guiding rule: **prefer CLI tools and
CI workflows over MCP**, because they are more reliable, reproducible, and consume
less model context. AI security review **complements** these tools; it does not
replace them.

---

## 1. Tools and status

| Tool | Purpose | Where it runs | Status |
|---|---|---|---|
| `dotnet list package --vulnerable --include-transitive` | Known CVEs in NuGet deps | CLI + CI | planned (Phase 1) |
| `npm audit` | Known CVEs in npm deps | CLI + CI | planned (Phase 1) |
| **Gitleaks** | Detect committed secrets | CI (pre-commit optional) | planned (Phase 1) |
| **Semgrep** | Static analysis (SAST) | CI | planned (Phase 4+) |
| **Trivy** | Container + dependency + config scan | CI (from Docker phase) | planned (Phase 4+) |
| **Dependabot** | Dependency update PRs + advisories | GitHub | planned (Phase 1) |
| CodeQL | Deep SAST (GitHub native) | CI | optional |

No tool is marked "active" until it runs in CI with evidence.

## 2. Secrets

- Secrets are **never** committed; `.gitignore` covers `.env*`, keys, and certs.
- Development secrets live in environment variables / user-secrets, never in
  source or in the frontend bundle.
- **Gitleaks** runs over history in CI to catch anything missed.
- On a leaked secret: rotate it, purge history, and document the incident.
- Rotate: DB credentials, API keys, AI provider keys, and any signing key.
- A concrete rotation checklist is maintained when the first real secret is
  introduced (Phase 1).

## 3. Dependency and supply-chain hygiene

- Pin versions; keep lockfiles committed.
- CI fails on unaddressed critical/high vulnerabilities.
- New dependencies require a license review (no unknown/incompatible licenses).
- Prefer well-maintained, widely-used packages.

## 4. Container and infrastructure scanning

- From the Docker phase onward, **Trivy** scans images and IaC/config.
- Execution-service images are scanned the same as application images.
- The sandbox is never given the Docker socket or host privileges.

## 5. CI integration plan

| Workflow | Checks | Phase |
|---|---|---|
| `docs-check.yml` | Checklist consistency, JSON validity, Markdown links | Phase 0 (active) |
| `ci.yml` | build, tests, migration drift | Phase 1 |
| `security.yml` | gitleaks, `dotnet list --vulnerable`, `npm audit` | Phase 1 |
| `sast.yml` | Semgrep/CodeQL | Phase 4+ |
| container scan | Trivy on built images | Phase 4+ |

## 6. AI-assisted security review

- The `security-review` skill and the read-only `security` agent perform
  code-level review.
- Findings are verified before they are reported; a suspected issue that cannot
  be reproduced is recorded as `unverified`, not as a finding.
- AI review output is **evidence-assisted**, not authoritative: it is combined
  with automated scans and, for critical surfaces (execution sandbox, auth,
  AI tools), independent retest.

## 7. Never do

- Provide unrestricted production database access to any tool or agent.
- Expose Docker host control or privileged infrastructure to untrusted workloads.
- Disable a security gate to make a change pass.
- Commit, log, or send secrets to any provider.
