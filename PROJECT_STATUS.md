# Project Status

> **Resumable status file.** Read this first after any context limit or
> interruption. Keep it accurate: never mark work complete without evidence
> (`AGENTS.md` §3).

- **Product:** CodePilot Academy
- **Repository:** `codepilot-academy`
- **Current phase:** Phase 1 foundation + first learner slice (early Phase 2/3
  capabilities)
- **Current milestone:** **M3.10 — First learner experience (vertical slice)** +
  **M3.11 — Flight Deck UI redesign** + **M3.12 — Flight Deck v2 interactive
  upgrade** + **M3.13 — Blueprint Flight Manual redesign (v3)** + **M3.14 —
  Cobalt Studio redesign (v4)** — implemented, tested and committed on `main`
  (see `git log -1`)
- **Last updated:** 2026-12-26
- **HEAD / origin/main:** M3.14 commit on `main` (verify with `git log -1`)

---

## Milestone 3 — Authentication, API & Frontend Foundations

| Step | Scope | Status |
|---|---|---|
| M3.1–M3.7 | Identity, API foundations, cookie auth, email flows, hardening, authorization | Done |
| M3.8 | Design system & frontend UI foundation | Done |
| M3.9 | i18n (EN + TR) architecture + M39-4F visual/a11y audit + 4G docs | Done (`f4a0b84`) |
| M3.10 | First learner experience: public/auth screens, learner shell, dashboard, learning path, lessons, static exercises, persistent progress | Done (see `git log`) |
| M3.11 | Flight Deck UI redesign: self-hosted type roles, landing/hero redesign, GSAP motion, Three.js hero compass, refreshed shell/auth/learner screens | Done (see `git log`) |
| M3.12 | Flight Deck v2 interactive upgrade: interactive hero deck (tabbed cockpit preview + pause/play rotation), upgraded Three.js globe scene, bento features with vignettes, scroll-driven lesson console, kinetic band, split-screen auth, dashboard polish | Done (see `git log`; superseded visually by M3.13) |
| M3.13 | Blueprint Flight Manual redesign (v3): cobalt blueprint sheets, drafting paper, highlighter review marks, ink manual pages; new fixed token groups; voxel "C#" Three.js hero; paper hero deck sheet; four manual feature plates; highlighter slogan poster; ink lesson-manual `StepsShowcase`; restyled shells/auth/dashboard | Done (see `git log`; visually superseded by M3.14) |
| M3.14 | Cobalt Studio redesign (v4): ice-blue studio canvas, white rounded surfaces, royal-blue ocean panels, deep-navy night terminals, sky/cloud fixed groups; all 19 component-library CSS modules plus every shell/page/auth surface renewed; hero leads with oversized headline + product window; flight wording removed from EN/TR copy | Done (see `git log`) |

### M3.14 — Cobalt Studio redesign (v4)

Canonical decision: [`ADR-0016`](docs/engineering/adr/ADR-0016-cobalt-studio-redesign.md)
(supersedes the visual language of [`ADR-0015`](docs/engineering/adr/ADR-0015-blueprint-flight-manual.md),
[`ADR-0014`](docs/engineering/adr/ADR-0014-interactive-flight-deck-v2.md) and
[`ADR-0013`](docs/engineering/adr/ADR-0013-visual-identity-motion-graphics.md), whose
motion/interaction/accessibility constraints remain in force),
[`docs/architecture/frontend-design-system.md`](docs/architecture/frontend-design-system.md).
Verification record:
[`docs/audit/2026-12-26-ui-redesign-v4-verification.md`](docs/audit/2026-12-26-ui-redesign-v4-verification.md).

- **Why:** the owner rejected v3 (`78feb1f`) and asked for two things: the
  opening must present/sell the site much better, and the redesign must renew
  the components generally, not only the landing page. v4 replaces the
  blueprint/paper/highlighter world with **Cobalt Studio**.
- **Tokens:** `color-blueprint-*`, `color-highlight-*`, `color-paper-*` and
  `color-ink-*` replaced by fixed theme-independent groups `color-ocean-*`,
  `color-night-*`, `color-sky-*` and `color-cloud-*`; semantic light/dark
  palettes retuned (ice-blue light canvas, white surfaces; navy night dark);
  rounded radius scale with new `3xl`, pill actions, soft shadows. **243 tokens**
  (was 228); contrast suite rewritten (14 tests) for every fixed group and
  semantic pair.
- **Components:** all 19 CSS modules under `src/components/**` rewritten
  (buttons/links, forms, feedback, layout, navigation, overlays, typography)
  to the Cobalt Studio geometry and palettes; API, roles, keyboard behavior and
  i18n isolation unchanged.
- **Landing:** hero leads with the oversized Space Grotesk `h1`
  (`landing.titleLead` + sky-highlighted `titleAccent`), honest pitch, pill CTAs
  and facts row; `sheetBar`/`sheetTag` moved to the hero footer (no eyebrow
  above the heading). `HeroCompass` rewritten as a rounded voxel "C#" studio
  scene (cloud/ocean blocks, navy edges; lazy, reduced-motion skip, visibility
  pause, disposal, CSS fallback, hidden below 1120 px). `HeroDeck` restyled as a
  deep-navy night terminal with sky/navy pills and cloud progress card
  (behavior and honesty copy unchanged; sample code no longer uses flight
  wording). Four rounded plates rotate cloud → ocean → sky → night via
  `--plate-*`; night slogan band with sky "Master."; light `StepsShowcase` with
  sticky night console and rounded step cards; ocean closing CTA.
- **Shell/auth/pages:** non-sticky white header with rounded royal-blue brand
  tile and pill nav; auth split-screen keeps single `h1`/labels with an ocean
  showcase; dashboard/curriculum/lesson/profile/not-found/editor surfaces
  restyled; dashboard and curriculum eyebrow kickers removed; English and
  Turkish copy refreshed to remove flight/aviation wording while keeping
  static-check honesty notes.
- **Constraints held:** no new dependencies; headers remain non-sticky
  (M39-4F-009); all copy via i18n (EN + TR); tabs/keyboard/pause-play rotation,
  skip link, theme group and language combobox unchanged; exercises remain
  static structural checks and the UI states C# is not compiled or run.
- **Verification:** tokens:check OK (243); i18n:check OK; typecheck/lint clean;
  frontend **254 tests / 34 files** (was 251 / 34); build success — entry JS
  414.79 kB (123.34 kB gzip), CSS 126.77 kB (24.41 kB gzip), Three.js 753.95 kB
  lazy; real Chromium **18 steps, 40 overflow checks 0 failures, 11 axe runs 0
  violations, 0 page errors**; hero canvas ready at 1440, 18 reveals 0 hidden,
  steps scroll activates practice layer, reduced motion no canvas / rotation
  paused 6 s.

### M3.13 — Blueprint Flight Manual redesign (v3)

Canonical decision: [`ADR-0015`](docs/engineering/adr/ADR-0015-blueprint-flight-manual.md)
(supersedes the visual language of [`ADR-0013`](docs/engineering/adr/ADR-0013-visual-identity-motion-graphics.md)
and [`ADR-0014`](docs/engineering/adr/ADR-0014-interactive-flight-deck-v2.md), whose
motion/interaction/accessibility constraints remain in force),
[`docs/architecture/frontend-design-system.md`](docs/architecture/frontend-design-system.md).
Verification record:
[`docs/audit/2026-12-26-ui-redesign-v3-verification.md`](docs/audit/2026-12-26-ui-redesign-v3-verification.md).

- **Why:** the owner rejected both shipped Flight Deck iterations (v1 `f2be9a3`
  and the dark-navy v2 `a8a7a83`) and asked to start over from the concept with
  a bolder direction. v3 replaces the navy cockpit/glass world with a
  **Blueprint Flight Manual**: saturated cobalt blueprint sheets (`#1b3fd1`),
  warm drafting paper (`#f3f0e7` / `#fbf9f3`), ink-navy manual pages and
  highlighter-yellow annotation (`#ffd43b`), sharp radii and hard offset paper
  shadows.
- **Tokens:** `color-flight-*` replaced by fixed theme-independent groups
  `color-blueprint-*`, `color-highlight-*`, `color-paper-*`, `color-ink-*`;
  semantic light/dark palettes retuned to paper/ink; selection tokens; sharper
  radii. **228 tokens** (was 207); contrast suite rewritten (11 tests) for every
  fixed surface. Zero `color-flight` references remain in source.
- **Landing:** blueprint hero with title-block metadata strip (reusing
  `landing.eyebrow`), split `h1` (`landing.titleLead`/`titleAccent`) with
  highlighter marker accent, facts strip, highlighter CTA, drafting-frame
  fallback. `HeroCompass` rewritten in place as a Three.js **voxel "C#" block
  monogram** (instanced paper/highlight blocks, ink edges, registration frame
  with crosshairs; lazy, reduced-motion skip, visibility pause, disposal, CSS
  fallback). `HeroDeck` markup/behavior unchanged, restyled as a paper preview
  sheet. Features are four full-width manual plates (paper → cobalt →
  highlighter → ink) consuming `--plate-*` vars in `BentoVisuals`; the slogan
  band is a highlighter poster; `StepsShowcase` is an ink manual page with a
  sticky paper sheet and yellow active step; closing CTA is a cobalt sheet.
- **Shell/auth/dashboard/prose:** non-sticky drafting-paper header with
  cobalt/highlighter masthead stripe and 2px ink rule, cobalt square BrandMark
  with ink frame and yellow shadow; app header flat cobalt accent (v2 gradient
  removed) with yellow active nav; auth split-screen keeps its single `h1` and
  labels with a fixed cobalt blueprint showcase (grid, registration ring,
  highlighter stamp, ink code snippet); dashboard continue card is an ink manual
  card; `.codeBlock` uses fixed ink tokens.
- **Constraints held:** all copy via i18n (EN + TR new title keys); no new
  dependencies; headers remain non-sticky (M39-4F-009); test-asserted headings,
  roles, copy, tab behavior, pause/play rotation, skip link, theme group and
  language combobox unchanged; exercises remain static structural checks and
  the UI states C# is not compiled or run.
- **Verification:** tokens:check OK (228); i18n:check OK; typecheck/lint clean;
  frontend **251 tests / 34 files** (was 248 / 34); build success — entry JS
  414.60 kB (123.30 kB gzip), CSS 129.57 kB (24.55 kB gzip), Three.js 753.95 kB /
  GSAP 70.35 kB / ScrollTrigger 42.83 kB lazy chunks; real Chromium **18 steps,
  40 overflow checks 0 failures, 11 axe runs 0 violations, 0 page errors**;
  hero canvas 835×880 ready, 19 reveals 0 hidden, steps scroll activates
  practice layer, reduced motion no canvas / rotation paused 6 s.

### M3.12 — Flight Deck v2 interactive upgrade

Canonical decision: [`ADR-0014`](docs/engineering/adr/ADR-0014-interactive-flight-deck-v2.md)
(extends [`ADR-0013`](docs/engineering/adr/ADR-0013-visual-identity-motion-graphics.md), which remains in force),
[`docs/architecture/frontend-design-system.md`](docs/architecture/frontend-design-system.md).
Verification record:
[`docs/audit/2026-12-25-ui-redesign-v2-verification.md`](docs/audit/2026-12-25-ui-redesign-v2-verification.md).

- **Why:** the owner reviewed the shipped v1 Flight Deck redesign and rejected it
  as not advanced enough; v2 raises interactivity and craft without loosening
  the v1 accessibility/motion/token constraints.
- **Landing:** `HeroDeck` tabbed cockpit preview (Flight plan / Editor / Check,
  WAI-ARIA tabs + arrow/Home/End keys, auto-rotation only when motion is allowed,
  paused on hover/focus, explicit 44×44 px pause/play toggle, stops on manual
  selection, pointer tilt skipped for reduced motion/coarse pointers); upgraded
  `HeroCompass` wireframe globe (vertices, inner icosahedron/octahedron, glow,
  three orbit rings + satellites, pulsing arcs, starfield, pointer parallax);
  asymmetric bento features with decorative `aria-hidden` vignettes; static token
  strip replaces the moving marquee; `StepsShowcase` sticky lesson console driven
  by a 1px pixel-scan-line `IntersectionObserver`; oversized "Learn. Build.
  Master." band with GSAP scrub drift/rotation; closing CTA rings + horizon grid.
- **Auth/dashboard:** `AuthCard` now a split-screen shell (form left, dark
  "Inside the cockpit" showcase right, stacks ≤900 px) with unchanged single
  `h1` and form labels; dashboard gains orbit motif, status dot, large percent
  readout beside the unchanged `Progress` bar/label, sunken stats and hoverable
  path rows.
- **Tokens/i18n:** +5 tokens (207 total: `font-size-hero` widened, new
  `font-size-mega`, `color-flight-glow-soft`, `color-flight-glass(-strong)`,
  `color-flight-grid-strong`); new deck/bento/scroll-cue/auth-showcase strings in
  EN and TR (`i18n:check` OK); copy avoids glyphs missing from the latin font
  subsets (e.g. `→`).
- **Tests/verification:** frontend **248 tests / 34 files** (+3: 2 `HeroDeck`
  interaction tests, 1 auth showcase test; additive bento/scroll-cue assertions);
  real Chromium **18 steps**, 40 overflow checks 0 failures, 11 axe runs 0
  violations, 0 page errors; hero canvas ready 864×864; 19 reveal elements 0
  hidden before/after scroll; steps scroll activates the practice layer; reduced
  motion creates no canvas and keeps rotation paused. No new dependencies;
  headers remain non-sticky (M39-4F-009 unchanged).

### M3.11 — Flight Deck UI redesign

Canonical decision: [`ADR-0013`](docs/engineering/adr/ADR-0013-visual-identity-motion-graphics.md),
[`docs/architecture/frontend-design-system.md`](docs/architecture/frontend-design-system.md).
Verification record:
[`docs/audit/2026-12-25-ui-redesign-verification.md`](docs/audit/2026-12-25-ui-redesign-verification.md).

- **Visual identity:** deep-navy flight-deck panels, blueprint grid/glow,
  mono instrument labels, numbered steps, solid-fill CTA buttons, compass-arrow
  brand mark; applied to landing (hero, flight-plan preview, features, steps,
  closing CTA), public/app headers, footer, auth card, dashboard continue card,
  curriculum path, lesson/editor surfaces and profile.
- **Typography:** self-hosted variable fonts via `@fontsource-variable` —
  Space Grotesk (display headings), Manrope (body), JetBrains Mono (code/labels);
  no external font CDN.
- **Tokens:** +26 tokens (202 total) including `font-display`, display
  letter-spacing, `font-size-hero` and theme-independent `color-flight-*`
  tokens; flight-panel contrast pairs asserted in `tokens.contrast.test.ts`.
- **Motion (GSAP):** dynamically imported on the landing page only when motion
  is allowed; hero entrance + enter-only scroll reveals; below-the-fold content
  is visible by default; `gsap.context` cleanup; fully skipped under
  `prefers-reduced-motion`.
- **Graphics (Three.js):** lazy, decorative `HeroCompass` wireframe scene with
  WebGL-failure fallback to CSS rings, visible-only rendering, reduced-motion
  skip, and complete GPU resource disposal.
- **Copy/i18n:** new landing facts, path preview labels, steps and CTA copy plus
  dashboard/curriculum eyebrows added to EN and TR; `npm run i18n:check` passes
  (2 locales × 6 namespaces).
- **Tests/verification:** frontend **245 tests / 34 files** (incl. 5 new landing
  scene/fallback tests and 2 flight contrast tests); real Chromium 15 steps,
  40 overflow checks 0 failures, 11 axe runs 0 violations, 0 page errors,
  reduced-motion pass with no canvas. Three.js and GSAP are separate lazy build
  chunks; headers remain non-sticky (M39-4F-009 unchanged).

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
| `npm run tokens:check` | in sync (**243 tokens**; 228 after M3.13, 207 after M3.12, 202 after M3.11, 176 before M3.11) — verified 2026-12-26 |
| `npm run i18n:check` | OK — 2 locales × 6 namespaces = 12 files (incl. `landing.titleLead`/`titleAccent` EN/TR) — verified 2026-12-26 |
| `npm test` (frontend) | **254 passed, 34 files** (was 251 after M3.13; M3.14 rewrote the contrast suite for ocean/night/sky/cloud) — verified 2026-12-26 |
| `npm run build` | success (2026-12-26); entry 414.79 kB (123.34 kB gzip), CSS 126.77 kB (24.41 kB gzip); Three.js (753.95 kB) / GSAP (70.35 kB) / ScrollTrigger (42.83 kB) emitted as lazy chunks; no showcase code in production bundle |
| Real-browser Chromium verification (local API + Vite) | first slice: 25 steps, 75 overflow checks 0 failures, 10 axe runs 0 violations; editor follow-up: 14 steps, 12 overflow checks 0 failures, 4 axe runs 0 violations; redesign v1: 15 steps, 40 overflow checks 0 failures, 11 axe runs 0 violations; redesign v2: 18 steps, 40 overflow checks 0 failures, 11 axe runs 0 violations; redesign v3 (2026-12-26): 18 steps, 40 overflow checks 0 failures, 11 axe runs 0 violations, 0 page errors, canvas ready 835×880, 19 reveals 0 hidden; redesign v4 (2026-12-26): 18 steps, 40 overflow checks 0 failures, 11 axe runs 0 violations, 0 page errors, canvas ready 835×895, 18 reveals 0 hidden, steps practice layer activated, reduced-motion no canvas and rotation paused — all 0 page errors |
| repo checks (links / checklist / config / architecture) | all OK |

> Scope rule: frontend counts (254 tests / 34 files) and backend counts (101
> tests) are separate suites and are never combined. Backend code was not
> changed for M3.11, M3.12, M3.13 or M3.14; the backend figures above remain from the
> M3.10 verification on 2026-12-25.
>
> Environment note (2026-12-25): this machine's installed .NET SDKs did not
> include the `global.json` requirement (10.0.401), so local backend
> verification used a temporary install of SDK 10.0.401 under the temp directory.
> `global.json` was not changed; CI uses `setup-dotnet` with `global.json`.

## How to resume

1. Read `AGENTS.md`, then `docs/README.md`.
2. Read `docs/architecture/learning.md`, `ADR-0012`,
   `docs/audit/2026-12-25-learner-experience-verification.md`, `ADR-0016`,
   `docs/audit/2026-12-26-ui-redesign-v4-verification.md`,
   `docs/architecture/frontend-design-system.md`, `ADR-0011`, the earlier
   `ADR-0013`/`ADR-0014`/`ADR-0015` records (visual language superseded; motion
   and interaction constraints retained), and the auth/authorization docs.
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
