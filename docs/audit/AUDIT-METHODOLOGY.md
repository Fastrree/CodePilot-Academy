# Independent Audit Methodology

> Goal: leave no known critical/high security, correctness, or performance issue
> in a single code block. "Zero risk" cannot be guaranteed; what is guaranteed is
> **zero known critical/high findings, with evidence**, and a retest closure.

## 1. Why independent audit

Independent auditors (Big 4, Trail of Bits, NCC Group, Cure53, OWASP projects)
separate concerns:

- **SAST/SCA/secret scan:** automated, broad, noisy.
- **Manual code review:** business logic, authorization, isolation, race
  conditions, error paths.
- **DAST/pentest:** verification on a running system, combined with code evidence.
- **Threat modeling:** STRIDE/DFD design risks.
- **Finding verification:** reproduce every claim; eliminate false positives.
- **Retest:** independently confirm the fix actually closed the finding.
- **Evidence chain:** file:line, commit, test, recording, CVSS, status.

In CodePilot Academy each finding gets an `AUD-<ID>` and passes these gates.

## 2. Audit layers

### Layer 0 — Context building
- Build each module's assumptions, guarantees, dependencies, and trust boundaries.
- Container/component map and data-flow diagram.
- Trust boundaries: learner ↔ editor ↔ admin, user data isolation, execution
  sandbox, AI provider, retrieval corpus.

### Layer 1 — Automated gates
- `dotnet build` with analyzers; all warnings.
- `dotnet list package --vulnerable --include-transitive`; deprecated + license inventory.
- `npm audit` / `npm outdated`.
- Secret scanning (gitleaks or equivalent).
- SAST (Semgrep/CodeQL) where installable; otherwise Roslyn analyzers + manual patterns.
- Tests: unit + integration + E2E smoke; coverage report.
- Performance: slow-query log, `EXPLAIN ANALYZE`, memory/GC profile.

### Layer 2 — Manual, file by file
For each file, at least:

1. Where does input come from; is it validated and encoded?
2. Who enforces authorization; is user/tenant isolation preserved?
3. On failure, is data consistent; is the transaction rolled back?
4. If two requests arrive at once, is there a race or duplicate write?
5. Is the query N+1 or missing an index; does it fetch too much?
6. Are secrets/PII logged; does an error message leak information?
7. Are cancel/timeout/retry behaviors defined?
8. Is there a test, and does it actually catch the bug?

Priority: security/authorization → learner data isolation → execution sandbox →
AI prompt-injection/tools → integrations → reporting.

### Layer 3 — Finding verification
- Each finding: title, severity (Critical/High/Medium/Low), CVSS, file:line,
  scenario, evidence, impact, fix, test.
- Second pass (false-positive check): is it actually exploitable?
- Third pass: does the fix create a new issue or regression?
- No finding enters the report without evidence; say "verified/unverified",
  never "maybe".

### Layer 4 — Fix and regression
- Test-first: failing test, then fix.
- At least one regression test per fix.
- Schema changes use expand-and-contract migration.
- Idempotency and concurrency tests on critical flows.

### Layer 5 — Independent retest
- A different session/agent than the one that fixed it re-checks.
- `verification-before-completion`: no "done" without command output and test evidence.
- Retest result marked `CLOSED` / `OPEN` / `PARTIAL`.

## 3. Quality gates

| Gate | Threshold |
|---|---|
| Build | 0 errors, 0 warnings (documented suppressions need an ADR) |
| Known Critical/High security | 0 |
| Cross-user isolation test | 0 failing scenarios |
| Critical-flow E2E | 100% pass |
| Unit tests | 100% pass |
| Integration tests | 100% except documented, known failures |
| Execution sandbox | isolation/limits/network/cleanup all enforced |
| AI safety | no prompt-injection bypass; tools authorized |
| Accessibility | WCAG AA critical violations: 0 |
| Secrets | 0 verified secrets in history |
| Licenses | 0 unknown/incompatible licenses |

## 4. Finding record format

```text
AUD-0001
Title       : ...
Severity    : High (CVSS 8.1)
Location    : src/.../File.cs:214
Scenario    : ...
Evidence    : test/step/log
Impact      : ...
Fix         : ...
Regression  : Test_Name
Status      : OPEN / FIXED / RETEST
Related     : checklist ID(s), ADR(s)
```

## 5. Scope and limits

- Third-party providers' own infrastructure is not audited; the integration
  boundary and contract are verified.
- No testing against live production data without production credentials/DB.
- Legal/compliance is supported by technical controls; legal review is separate.
- Penetration testing is performed only on authorized systems; testing
  third-party systems without permission is prohibited.
