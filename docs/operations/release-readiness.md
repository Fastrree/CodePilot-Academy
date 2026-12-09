# Release Readiness

> The sequence to follow before any release. It executes the
> [Quality Gates](../engineering/QUALITY-GATES.md) for a specific version.

## 1. Pre-flight

- [ ] `main` CI green (build-test + migrations).
- [ ] All phase-gate items for the current phase are `Implemented` (or deferred in writing).
- [ ] No open P0 findings in the latest audit.
- [ ] Documentation and ADRs updated for everything in the release.
- [ ] `PROJECT_STATUS.md` reflects the release.

## 2. Verification

- [ ] Backend: `dotnet build` + full test suite green.
- [ ] Database: migration applies cleanly on a real PostgreSQL instance; drift check clean.
- [ ] Frontend: typecheck + lint + tests green; production build succeeds.
- [ ] Execution service: sandbox tests green (isolation, limits, network, cleanup).
- [ ] AI: provider-failure behavior verified; core flows work without AI.
- [ ] Security: dependency scan shows no unaddressed critical/high.
- [ ] Accessibility: automated checks + manual keyboard pass.

## 3. Backup & rollback

- [ ] Fresh backup taken; last backup run succeeded.
- [ ] Migration rollback plan written (or expand-and-contract confirmed).
- [ ] Rollback procedure verified.

## 4. Deploy

- [ ] Health checks return 200 after deploy.
- [ ] Smoke: auth → open a lesson → run a real exercise → view progress.
- [ ] AI tutor responds; disabling AI still leaves core flows working.

## 5. Post-deploy

- [ ] Monitoring/alerts show no error spike.
- [ ] Release note recorded (version, date, changes, known limits).
- [ ] Any incident opened in `docs/audit/` or the runbook.

## Evidence retention

| Evidence | Location | Retention |
|---|---|---|
| CI logs | CI provider | 90 days |
| E2E report/screenshots | artifact | 7–14 days |
| Backups | storage | 30 days |
| Drill records | committed docs | permanent |
| Gate result | `PHASE-GATES.md` | permanent |
