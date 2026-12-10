# Project Status

> **Resumable status file.** Read this first after any context limit or
> interruption. Keep it accurate: never mark work complete without evidence
> (`AGENTS.md` §3).

- **Product:** CodePilot Academy
- **Repository:** `codepilot-academy`
- **Current phase:** Phase 1 — Core foundation
- **Current milestone:** **M3.8 — Design System & Frontend UI Foundation — DONE**
- **Last updated:** 2026-12-11

---

## Milestone 3 — Authentication, API & Frontend Foundations

| Step | Scope | Status |
|---|---|---|
| M3.1–M3.7 | Identity, API foundations, cookie auth, email flows, hardening, authorization | Done |
| M3.8 | Design system & frontend UI foundation | Done |
| M3.9 | i18n (EN + TR) architecture | Not started (awaiting approval) |

### M3.8 — Design system

- **Single token source:** `src/CodePilot.Web/src/design-tokens/tokens.ts` (174 tokens)
  generated into `tokens.generated.css` by `scripts/generate-css-tokens.mjs`; drift is
  rejected locally and in CI (`npm run tokens:check`). ADR-0011.
- **Theming:** light / dark / system via `ThemeProvider` + `data-theme` + `color-scheme`,
  persisted in `localStorage`, applied pre-paint by an inline script in `index.html`
  (no flash); storage/matchMedia failures never block the app.
- **Component library (33 components):** layout, typography, actions, forms, feedback,
  overlays, navigation — CSS Modules, token-based, strict TypeScript, native-first a11y.
- **Accessibility:** axe-core over component compositions + showcase (light/dark);
  token contrast asserted (≥4.5:1 text, ≥3:1 focus); keyboard + dialog focus tests.
  Two real defects found and fixed (light `color-danger` contrast 4.41:1; showcase
  heading-order jump).
- **Responsive:** real-browser (Chromium) check at 320/375/768/1024/1440 — **0 px
  horizontal overflow** on every page × width.
- **Showcase:** development-only (`?showcase`, `import.meta.env.DEV`); the production
  bundle contains no showcase code or showcase-only CSS (verified by inspecting `dist/`).
- **Dev-only deps:** `axe-core` (MPL-2.0) and `@testing-library/user-event` (MIT) —
  devDependencies only (runtime `dependencies` unchanged: react, react-dom).

### Verified commands (real results)

| Command | Result |
|---|---|
| `npm run typecheck` (frontend, strict) | clean |
| `npm run lint` | clean |
| `npm run tokens:check` | in sync (174 tokens) |
| `npm test` (frontend) | **82 passed** (12 files) |
| `npm run build` | success; single JS chunk; no showcase code |
| Chromium responsive check (5 widths × 2 pages) | 0 px overflow everywhere |
| `dotnet build CodePilot.sln -c Release` | 0 warnings, 0 errors |
| `dotnet ef migrations has-pending-model-changes` | no drift |
| `dotnet test CodePilot.sln -c Release` (isolated PostgreSQL) | **92 passed, 0 skipped** |
| repo checks (links / checklist / config / architecture) | all OK |

> CI results for the pushed commit are reported in the milestone report.

## How to resume

1. Read `AGENTS.md`, then `docs/README.md`.
2. Read `docs/architecture/frontend-design-system.md`, ADR-0011,
   `docs/architecture/authorization.md`, `authentication.md`, `identity.md`, `api.md`.
3. Run the gates: frontend `npm run tokens:check && npm run typecheck && npm run lint &&
   npm test && npm run build`; backend build/test; repo checks.

## Open items / known limitations

- **No product screens yet** — M3.8 is the design-system foundation only (no login UI,
  dashboard, lessons, Monaco, AI chat, or backend integration).
- **i18n not wired** (`CP-FE-010` Open): components take labels/children as props, so no
  new hardcoded product copy was introduced, but the showcase and app shell still use
  literal English strings until the i18n milestone.
- **Accessibility is not fully audited:** a manual screen-reader pass (`CP-A11Y-007`) and
  a full manual audit (200% zoom/reflow, forced colors, long translations) remain. `axe`
  passing is **not** proof of full WCAG conformance; `color-contrast` is disabled in the
  jsdom axe runs (verified separately against tokens).
- **Theming requires JavaScript** for the pre-paint decision (no-JS → light theme).
- **Deployment-dependent (unchanged):** real email provider, HTTPS, Data Protection key
  persistence, trusted proxy — not production-ready.
- **Token generator** adds a build step; the committed `tokens.generated.css` must stay in
  sync (guarded by `tokens:check`).
- **Local env notes:** a stale `MSBuildSDKsPath` breaks `.NET` builds; the local DB suite
  needs the throwaway PostgreSQL started in the same command; the harness sets `BASE_URL`
  (do not use that name in scripts).

## Next step

Await owner approval to begin **M3.9 — i18n (EN + TR) architecture**. Do not start without
explicit approval.
