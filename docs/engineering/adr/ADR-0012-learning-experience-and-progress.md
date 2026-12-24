# ADR-0012 — Learning content, learner progress and static exercise checks

**Date:** 2026-12-25
**Status:** Accepted
**Deciders:** Engineering + Product
**Related:** ADR-0001 (modular monolith), ADR-0004 (isolated execution),
ADR-0007 (database/migrations), ADR-0010 (authorization), ADR-0011 (frontend
design system); `docs/architecture/learning.md`

## Context

The platform had identity, authorization, the design system, i18n and the
development-only showcase, but **no learner experience**: no student shell, no
curriculum, no lesson content, no progress persistence and no exercises. The
product goal is a real C# learning journey in English and Turkish. A safe C#
execution service is explicitly not available yet (ADR-0004), so the product
must not pretend to run learner code.

## Decision

1. **New `CodePilot.Learning` module.** It owns the server-side curriculum
   catalog, localized content lookup, learner progress use cases and static
   exercise checks. It references `CodePilot.Database` (persistence) and
   `CodePilot.Identity` (`IUserContext`); it never references `CodePilot.Api`.
   `CodePilot.Database` hosts the `lesson_progress` entity/mapping so there is
   still a single `CodePilotDbContext`.
2. **Server-owned, embedded, localized catalog.** EN and TR curriculum documents
   live in `src/CodePilot.Learning/Content/curriculum-{en,tr}.json` as embedded
   resources (hyphenated names so they are not treated as satellite resources).
   `LearningCatalog` loads them at startup, validates structure/answer keys and
   enforces EN/TR parity; invalid content fails fast. Lesson text is delivered by
   the API (`Accept-Language`) so the frontend renders localized content without
   duplicating it in UI bundles. The frontend never receives answer keys,
   correct/incorrect feedback templates or validation regexes.
3. **Per-user progress in PostgreSQL.** One table, `lesson_progress`, keyed by
   `(UserId, LessonSlug)` with `LastViewedAtUtc`, nullable `CompletedAtUtc`, a
   cascade FK to `AspNetUsers` and an index on `(UserId, LastViewedAtUtc)`.
   Ownership is derived only from `IUserContext.UserId` (validated cookie
   identity); no endpoint accepts a user id. "Last viewed" and "continue" are
   derived from the rows, so marking viewed/completed is idempotent. Migration:
   `AddLessonProgress`.
4. **Learner-only API with CSRF.** `/api/v1/learning/*` uses the central
   `LearnerAccess` policy (no implicit admin/editor inheritance). All mutations
   (`view`, `completion`, exercise `check`) require the antiforgery header.
   Unknown or not-yet-published lessons return `404`.
5. **Static exercise checks, no execution.** Single-choice answers and code
   exercises are evaluated server-side. Code exercises use declared regex
   requirements and return per-requirement feedback; the response carries
   `staticCheck: true` and the UI states that code is not executed. No compiler,
   process, container or sandbox is invoked. Real compilation remains deferred to
   the isolated execution milestone (ADR-0004).
6. **Frontend learner experience.** A dependency-free History API router, an
   `AuthProvider` (cookie session + CSRF-aware API client), public/auth pages and
   an authenticated app shell (skip link, responsive navigation, theme/language
   controls, account menu) using the existing design system. All UI copy goes
   through i18next (`auth` + `learning` namespaces added). Loading, empty, error
   and success states are explicit.
7. **Accessibility trigger handled.** Repeated navigation now exists across
   product pages, so the M39-4F-008 re-open trigger fired: a keyboard-tested skip
   link targets `<main id="main-content">`. No sticky/fixed product header was
   added, so M39-4F-009 remains N/A with its re-open condition unchanged.

## Alternatives

| Alternative | Why rejected |
|---|---|
| Hardcode lesson text in frontend locale files | Would split content ownership between frontend bundles and backend validation; backend could not validate slugs/exercises or serve localized content consistently |
| Store curriculum in the database now | Authoring/editor workflows are not built yet; migrations for content would add complexity before the content model stabilizes |
| Client-side-only exercise checking | Violates "backend is central"; answer keys would ship to the client |
| Claim code execution via local process / Docker socket | Explicitly forbidden until the isolated execution service exists (ADR-0004) |
| New dependency for routing/state | A small History API router and React context cover the current screens without adding runtime packages |
| Sticky app header | Would trigger WCAG 2.4.11 focus-obstruction testing; a static header meets the need for now |

## Consequences

- (+) A real, tested learner slice exists: register/verify/sign in, dashboard,
  learning path, two published lessons (EN/TR), static exercises, persistent
  progress, profile and sign out.
- (+) Cross-user isolation and CSRF are enforced server-side and covered by tests.
- (+) Content and UI remain consistent: EN/TR parity is checked at startup and in
  tests; all user-visible UI strings are localized.
- (−) Content changes require a code deploy (embedded catalog); an authoring/CMS
  workflow remains future work.
- (−) Code exercises give static structural feedback, not compiler diagnostics;
  the UI explicitly says so.
- (−) Progress model stores only viewed/completed timestamps; mastery/spaced
  repetition signals are future work.
- Reversal cost: medium (content catalog + one table + one module; progress data
  is additive and can be migrated).

## Verification

- `docs/architecture/learning.md` (content model, endpoints, progress, security,
  static-check limits).
- `docs/audit/2026-12-25-learner-experience-verification.md` (real-browser
  verification: 25 steps, 75 overflow checks, 10 axe checks, 0 failures).
- Backend: `tests/CodePilot.Api.Tests/LearningTests.cs` (localized content,
  learner-only authorization, CSRF, per-user isolation, idempotent progress,
  exercise checks, catalog parity) — **101 tests passed** locally.
- Frontend: **230 tests across 32 files** (router, API client, auth provider,
  auth pages, learning pages, page axe checks) — verified 2026-12-25.
- Gates: `dotnet ef migrations has-pending-model-changes` clean; migration
  applied on PostgreSQL; `npm run typecheck`, `lint`, `tokens:check`,
  `i18n:check`, `build`; repo checks.
