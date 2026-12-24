# Quality Gates

**Last updated:** 2026-12-25
**Related:** `opencode.jsonc`, `.github/workflows/`, [`PHASE-GATES.md`](PHASE-GATES.md),
[`REGRESSION-GUARD.md`](REGRESSION-GUARD.md), [`../README.md`](../README.md)

> A gate is the difference between "it looks like it works" and "it is proven to
> work". If any required item below is not met, the change is not merged and no
> release is cut.

---

## Every commit (discipline)

- [ ] The change is one logical change; the message says what and, when useful, why.
- [ ] `AGENTS.md` §6.1 Regression Guard has been applied.
- [ ] No secret, connection string, key, or learner data is committed.
- [ ] Related documentation is updated in the **same** commit.

## Every pull request (mandatory, once code exists)

- [ ] Backend: `dotnet build` → no errors (warnings reported).
- [ ] Backend: unit + integration tests green.
- [ ] Database: `dotnet ef migrations has-pending-model-changes` → no drift.
- [ ] Database: migrations apply cleanly on a real PostgreSQL instance.
- [ ] Frontend: `tsc` (strict) → no errors; lint clean.
- [ ] Frontend: component tests green.
- [ ] New business rule has at least one test.
- [ ] Authorization/tenant/user-isolation changes have an explicit test.
- [ ] Execution-service changes have sandbox/limit/timeout tests.
- [ ] AI changes have prompt-injection and tool-authorization tests.
- [ ] Accessibility check for user-visible changes (keyboard, focus, contrast; see
      accessibility re-open triggers below).
- [ ] No `any` in TypeScript without a documented justification.
- [ ] No hardcoded user-facing strings (must go through i18n).
- [ ] Documentation / ADR updated where applicable.

### Accessibility re-open triggers (conditional — mandatory when triggered)

- [ ] **Skip mechanism (WCAG 2.2 SC 2.4.1, Level A):** when repeated header,
      navigation, sidebar, breadcrumb or toolbar blocks appear across multiple
      pages/views, evaluate a skip mechanism (skip link or equivalent) and test it
      with the keyboard. Do **not** treat a single focusable element before
      `<main>` as a violation by itself — the trigger is a repeated block that must
      be bypassed. **Status 2026-12-25:** the product shell now has repeated
      header/nav blocks and a skip link to `<main id="main-content">`; keep the
      keyboard check in every change that touches the shell.
- [ ] **Focus not obscured (WCAG 2.2 SC 2.4.11 AA / SC 2.4.12 AAA):** when a
      sticky/fixed header, topbar, sidebar, bottom navigation, toolbar or any fixed
      overlay over a scrollable area is added, test Tab and Shift+Tab across all
      focusables at 320/375/768/1024/1440 (light/dark, Chromium/Firefox/WebKit):
      focused element visibility, focus-rect vs fixed/sticky-rect overlap, and
      scroll-offset behavior (`scroll-padding-top` / `scroll-margin-top`).
      **2.4.11 (AA)** = the focused component must not be *entirely* hidden;
      **2.4.12 (AAA)** = no part may be hidden — report AAA separately as a
      stronger target, never as an AA requirement.
- [ ] **Showcase vs product:** development-only showcase elements (e.g. its sticky
      header) are not product-shell behaviour; do not use them as evidence for the
      product shell.

### Intentionally not yet mandatory in PRs

- [ ] End-to-end (Playwright) suite — runs after deploy / nightly (until Phase 4).
- [ ] Coverage threshold — measurement not yet established.
- [ ] SAST (CodeQL/Semgrep) and secret scanning — not wired yet.

> These close in later phase gates; see `PHASE-GATES.md`. Until then, no claim of
> "we have E2E/SAST/coverage" may be made.

## Every release / deploy (mandatory)

- [ ] `main` CI green (build-test + migrations).
- [ ] Fresh backup taken before deploy; last backup run succeeded.
- [ ] Migration, if any, has a written rollback plan.
- [ ] Security scan of dependencies shows no unaddressed critical/high.
- [ ] Smoke check: auth + one exercise executed with real compilation.
- [ ] AI provider outage does not break core learning flows.
- [ ] Release note recorded in `PROJECT_STATUS.md` or an audit log.

## Quarterly (operational drills)

- [ ] Restore drill from backup; row counts compared.
- [ ] Secret rotation (`SECURITY_TOOLING.md`).
- [ ] Dependency vulnerability scan (`dotnet list package --vulnerable`).
- [ ] Accessibility audit (automated + manual).
- [ ] Restore/prepare time measured against targets.

---

## Prohibitions

- Committing secrets, connection strings, private keys, or learner data.
- Simulating C# compilation or execution; faking compiler/runner output.
- Running untrusted learner code inside the main application process.
- Exposing hidden tests, answer keys, or evaluation secrets to the client.
- Trusting client-provided identity/role/tenant for authorization.
- Accepting payment/score/grade totals without server-side verification.
- Enforcing authorization only in the frontend.
- Shipping with `AI enabled` but no provider-failure fallback for core flows.
- Architectural change without documentation.
- Unproven "it passed" claims.
- Disabling or weakening a gate to make a change merge.

---

## Commands (expected toolchain)

```powershell
# Backend
dotnet build CodePilot.sln -c Release
dotnet test CodePilot.sln -c Release

# Database
dotnet tool restore
dotnet ef migrations has-pending-model-changes --project src/CodePilot.Database --startup-project src/CodePilot.Api

# Frontend
npm ci
npm run typecheck
npm run lint
npm test

# Docs / checklist / config consistency
node scripts/checklist/verify.mjs
node scripts/checklist/generate-status.mjs --check
node scripts/opencode/validate-config.mjs
```

---

## Evidence retention

| Evidence | Location | Retention |
|---|---|---|
| CI logs | GitHub Actions | 90 days |
| E2E report/screenshots | Actions artifact | 7–14 days |
| Backups | Actions artifact / storage | 30 days |
| Restore / drill records | committed docs | permanent |
| Audit findings | `docs/audit/` | permanent |
| Phase gate result | `PHASE-GATES.md` | permanent |

---

## Definition of Done

A change is "done" only when:

1. Code + tests + migration (if needed) are complete.
2. CI is green.
3. Identity/authorization/data-isolation boundaries are preserved and tested.
4. Invariants for money/score/progress (where relevant) are tested.
5. Documentation and ADR (if needed) are updated.
6. Accessibility was checked for user-visible behavior.
7. If deployed, smoke evidence exists.
