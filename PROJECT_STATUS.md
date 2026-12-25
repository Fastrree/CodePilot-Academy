# Project Status

> **Resumable status file.** Read this first after any context limit or
> interruption. Keep it accurate: never mark work complete without evidence
> (`AGENTS.md` §3).

- **Product:** CodePilot Academy
- **Repository:** `codepilot-academy`
- **Current phase:** Phase 1 foundation + first learner slice (early Phase 2/3
  capabilities)
- **Current milestone:** **M3.10 — First learner experience (vertical slice)** —
  implemented, tested and committed on `main` (see `git log -1`)
- **Last updated:** 2026-12-25
- **HEAD / origin/main:** M3.10 commit on `main` (verify with `git log -1`)

---

## Milestone 3 — Authentication, API & Frontend Foundations

| Step | Scope | Status |
|---|---|---|
| M3.1–M3.7 | Identity, API foundations, cookie auth, email flows, hardening, authorization | Done |
| M3.8 | Design system & frontend UI foundation | Done |
| M3.9 | i18n (EN + TR) architecture + M39-4F visual/a11y audit + 4G docs | Done (`f4a0b84`) |
| M3.10 | First learner experience: public/auth screens, learner shell, dashboard, learning path, lessons, static exercises, persistent progress | Done (see `git log`) |

### M3.10 — First learner experience

Canonical design: [`ADR-0012`](docs/engineering/adr/ADR-0012-learning-experience-and-progress.md),
[`docs/architecture/learning.md`](docs/architecture/learning.md).
Verification record:
[`docs/audit/2026-12-25-learner-experience-verification.md`](docs/audit/2026-12-25-learner-experience-verification.md).

- **Backend (`CodePilot.Learning`):**
  - Embedded localized curriculum catalog `Content/curriculum-{en,tr}.json`
    (course **C# Foundations**; 2 modules; published
    `variables-and-data-types` and `operators-and-expressions`; coming-soon
    `conditionals` and `loops`). `LearningCatalog` validates structure, IDs,
    answer keys, regexes and EN/TR parity at startup.
  - `lesson_progress` table (`LessonProgress` + configuration, migration
    `AddLessonProgress`): composite key `(UserId, LessonSlug)`, cascade FK,
    `(UserId, LastViewedAtUtc)` index.
  - `LearningService`: localized curriculum/lesson DTOs (answer keys/patterns
    never exposed), per-user progress from `IUserContext.UserId`, idempotent
    view/completion, static single-choice + code requirement checks.
  - Curriculum code exercises carry localized `templates` (id, label, code);
    `LearningCatalog` validates template ids/labels/code and EN/TR code parity;
    templates are editor insertion aids only and never replace static checks.
  - Endpoints under `/api/v1/learning` with `LearnerAccess` policy and
    antiforgery-protected mutations: `GET /curriculum`, `GET /lessons/{slug}`,
    `POST /lessons/{slug}/view`, `PUT /lessons/{slug}/completion`,
    `POST /lessons/{slug}/exercises/{exerciseId}/check`.
  - `/health` module list includes `CodePilot.Learning`.
- **Frontend (`src/CodePilot.Web`):**
  - Dependency-free History API router; typed API client (cookie credentials,
    `Accept-Language`, CSRF token cache/retry, RFC 9457 error mapping, 401
    session event); `AuthProvider` (identity only from `/api/v1/auth/me`).
  - Public pages: landing, sign in, register, verify email (resend), forgot and
    reset password.
  - Learner shell: skip link to `#main-content`, static responsive header/nav,
    theme/language controls, account menu (profile/sign out); protected routes
    redirect anonymous users with internal-only `returnTo`; non-learners see an
    access-denied state.
  - Screens: dashboard (continue/start/complete states, progress, path overview),
    learning path (modules/lessons, statuses, coming soon), lesson (objectives,
    blocks, code/tables/callouts, common mistakes, exercises, completion, next
    lesson), profile, not found.
  - Exercise **code editor** (`CodeEditor`): dependency-free highlighted editor
    with line numbers, template toolbar, filtered C# autocomplete listbox
    (`Ctrl+Space`, arrows, Enter/Tab, Escape) and a live **Next value** status
    box; static server checks remain authoritative.
  - i18n: `auth` + `learning` namespaces added (6 namespaces × EN/TR = 12 files);
    all UI strings localized; lesson content localized by the backend. Turkish
    curriculum/UI copy reviewed and corrected after owner testing (natural
    terminology, `Alıştırmalar`, `Yanıtı kontrol et`, grammar fixes).
  - Accessibility: M39-4F-008 trigger fired → skip link implemented and keyboard
    tested; M39-4F-009 still N/A (static header); page axe tests + real Chromium
    axe (10 first-slice runs + 4 editor follow-up runs, 0 violations); 75 + 12
    overflow checks, 0 failures.
- **Static-check honesty:** code exercises are checked structurally; **no C# is
  compiled or executed**; the UI states this explicitly. Real execution remains
  the isolated execution milestone (ADR-0004).
- **OpenCode autonomy:** `opencode.jsonc` now allows `shell` and
  `external_directory` for the owner-approved autonomous mission; hard policies
  still deny force-push, DROP DATABASE, `git reset --hard`, `git clean -f` and
  `secrets/**`. See `docs/development/OPENCODE_SETUP.md` §4.

### M3.9 — i18n and 4F/4G records (completed)

- i18n EN/TR foundation (`common`, `forms`, `errors`, `app` namespaces),
  race-safe locale switching, `LanguageSwitcher`, `npm run i18n:check`.
- M39-4F audit: `docs/audit/2026-12-24-m39-4f-a11y-audit.md` (001–007 PASS;
  008 skip link N/A → re-opened and implemented in M3.10; 009 still N/A with
  re-open condition).
- M39-4G documentation commit `f4a0b84` (pushed, CI + docs-check green).

### Verified commands (real results)

| Command | Result |
|---|---|
| `dotnet build CodePilot.sln -c Release` | 0 warnings, 0 errors (2026-12-25) |
| `dotnet test CodePilot.sln -c Release` (isolated PostgreSQL 18) | **101 passed, 0 skipped** (92 baseline + 9 `LearningTests`) — verified 2026-12-25 |
| `dotnet ef migrations has-pending-model-changes` | clean — no pending model changes (2026-12-25) |
| `dotnet ef database update` | `AddLessonProgress` applied on PostgreSQL (2026-12-25) |
| `npm run typecheck` (frontend, strict) | clean |
| `npm run lint` | clean |
| `npm run tokens:check` | in sync (**176 tokens**) |
| `npm run i18n:check` | OK — 2 locales × 6 namespaces = 12 files |
| `npm test` (frontend) | **238 passed, 33 files** (230 first slice + 8 `CodeEditor`) — verified 2026-12-25 |
| `npm run build` | success; no showcase code in production bundle |
| Real-browser Chromium verification (local API + Vite) | first slice: 25 steps, 75 overflow checks 0 failures, 10 axe runs 0 violations; editor follow-up: 14 steps, 12 overflow checks 0 failures, 4 axe runs 0 violations; 0 page errors |
| repo checks (links / checklist / config / architecture) | all OK |

> Scope rule: frontend counts (238 tests / 33 files) and backend counts (101
> tests) are separate suites and are never combined.
>
> Environment note (2026-12-25): this machine's installed .NET SDKs did not
> include the `global.json` requirement (10.0.401), so local backend
> verification used a temporary install of SDK 10.0.401 under the temp directory.
> `global.json` was not changed; CI uses `setup-dotnet` with `global.json`.

## How to resume

1. Read `AGENTS.md`, then `docs/README.md`.
2. Read `docs/architecture/learning.md`, `ADR-0012`,
   `docs/audit/2026-12-25-learner-experience-verification.md`,
   `docs/architecture/frontend-design-system.md`, `ADR-0011`, and the
   auth/authorization docs.
3. Run the gates: frontend `npm run tokens:check && npm run typecheck && npm run
   lint && npm test && npm run build`; `npm run i18n:check`; backend build/test
   (PostgreSQL `CODEPILOT_TEST_POSTGRES` required for DB tests); `dotnet ef
   migrations has-pending-model-changes`; repo checks.

## Open items / known limitations

- **Manual accessibility validations remain open:** real screen-reader pass
  (`CP-A11Y-007`, Open), real OS text scaling / 200% zoom & reflow, real Windows
  forced-colors / High Contrast, long translations / real content density,
  future product screens; WebKit Dialog Escape focus-restore observation
  (separate). New screens were browser-verified in Chromium only (not
  Firefox/WebKit).
- **Code exercises are static checks** — no C# compilation/execution; the UI
  says so. Isolated execution service (ADR-0004) remains future work.
- **Content is an embedded catalog** — no authoring/CMS workflow; adding lessons
  requires catalog changes and a deploy.
- **Progress model** stores viewed/completed timestamps only; mastery estimation,
  spaced repetition and learning-event analytics are future work.
- **Development email is log-only**; production email provider, HTTPS, trusted
  proxy, secret store and deployment hardening remain deployment prerequisites.
- **E2E verification is currently a one-off browser script** outside the repo;
  an automated E2E suite in CI remains future work (`CP-TEST-006`).
- **Local env notes:** `global.json` requires SDK 10.0.401; a stale
  `MSBuildSDKsPath` breaks `.NET` builds; backend DB suite needs PostgreSQL
  (`CODEPILOT_TEST_POSTGRES`); temp PostgreSQL cluster used for verification was
  stopped after use.

## Next step

Await owner direction. Recommended next valuable work: (1) expand the published
C# path with the next lessons/exercises using the same content validation, or
(2) start the isolated C# execution milestone (ADR-0004) as a separate
security-critical effort before claiming real code execution.
