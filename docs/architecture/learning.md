# Learning Experience (content, progress, static exercises)

**Last updated:** 2026-12-25
**Related:** ADR-0012, ADR-0004 (execution deferred), ADR-0007 (migrations),
ADR-0010 (authorization), ADR-0011 (design system), `docs/architecture/api.md`,
`docs/audit/2026-12-25-learner-experience-verification.md`

## Module and boundaries

- **`CodePilot.Learning`** (`src/CodePilot.Learning`) owns the embedded
  curriculum catalog, progress use cases and static exercise checks.
  - References `CodePilot.Database` (EF Core persistence) and
    `CodePilot.Identity` (`IUserContext`); never `CodePilot.Api`.
  - `LearningCatalog` is a singleton loaded at startup; invalid structure,
    duplicate IDs/slugs, invalid answer keys/patterns or EN/TR structural
    mismatch throws and prevents startup.
  - `LearningService` is scoped and derives the learner only from
    `IUserContext.UserId`.
- **`CodePilot.Database`** owns `LessonProgress` (`lesson_progress` table) and
  its EF configuration; there is still one `CodePilotDbContext`.
- **`CodePilot.Api`** exposes `/api/v1/learning` endpoints (composition root) and
  maps the new module into `/health` module output.

## Content catalog

- Embedded resources: `src/CodePilot.Learning/Content/curriculum-en.json` and
  `curriculum-tr.json` (hyphenated names stay in the main assembly instead of
  becoming culture satellite resources).
- Current catalog: course **C# Foundations** (`csharp-foundations`), 2 modules,
  4 lessons:
  - **Published:** `variables-and-data-types`, `operators-and-expressions`
    (objectives, 5 sections each with code/tables/callouts, common mistakes,
    single-choice + static code exercise, explanations).
  - **Coming soon:** `conditionals`, `loops` (metadata/objectives only; no
    content shipped; API returns 404).
- Each published lesson contains: `objectives`, `sections` (`paragraph`, `code`,
  `list`, `callout`, `table` blocks), `commonMistakes` (`mistake`, `why`, `fix`),
  `exercises` (`single-choice` with options + server-only answer key, or `code`
  with starter code + requirement patterns + labels + optional `templates`) and
  localized feedback/explanation.
- **Exercise templates:** each template has `id`, a localized `label` and a C#
  `code` block. Labels follow the locale; the code block is identical across EN
  and TR. `LearningCatalog` validates template ids/labels/code and EN/TR parity
  at startup. Templates are editor insertion aids only — they are not answers
  and do not bypass the static requirement checks.
- **Server-only fields:** `answerKey`, `correctFeedback`, `incorrectFeedback`,
  `explanation` (until checked) and regex `pattern` are never sent by the lesson
  endpoint. Lesson detail returns only `requirementLabels` for code exercises.

## Progress model

`lesson_progress`:

| Column | Type | Notes |
|---|---|---|
| `UserId` | uuid | composite PK part 1; FK → `AspNetUsers.Id`, `ON DELETE CASCADE` |
| `LessonSlug` | varchar(100) | composite PK part 2; catalog slug |
| `LastViewedAtUtc` | timestamptz | updated by `view` and `completion` |
| `CompletedAtUtc` | timestamptz null | set once by completion; cleared by `completed: false` |

- Index: `(UserId, LastViewedAtUtc)` for the last-viewed/continue lookup.
- Progress summary (returned with the curriculum): `completedLessons`,
  `totalLessons` (published lessons only), `percentComplete`, `lastLessonSlug`,
  `continueLessonSlug` (last viewed if incomplete, otherwise the next incomplete
  published lesson in order; `null` when everything is complete).
- Queries always filter by the authenticated user id; no client-supplied user id
  is accepted. Integration tests cover two learners on the same database.

## Endpoints

All require the `LearnerAccess` policy (role `learner`, exact — no implicit
inheritance from administrator/editor). Mutations require `X-CSRF-TOKEN`.

| Method | Route | Purpose | CSRF |
|---|---|---|---|
| GET | `/api/v1/learning/curriculum` | Localized curriculum + current learner progress | — |
| GET | `/api/v1/learning/lessons/{slug}` | One published lesson (content + exercises without answer data) | — |
| POST | `/api/v1/learning/lessons/{slug}/view` | Record last-viewed timestamp (idempotent upsert) | yes |
| PUT | `/api/v1/learning/lessons/{slug}/completion` | Set/clear completion `{ "completed": true }` | yes |
| POST | `/api/v1/learning/lessons/{slug}/exercises/{exerciseId}/check` | Static answer check `{ "answer": "..." }` | yes |

- Localization: `Accept-Language` (`en` default, `tr` supported); responses use
  the matching catalog. `404` for unknown/coming-soon lessons or unknown
  exercises (localized ProblemDetails).
- Validation: `Completed` is required on completion; `Answer` is 1–4000 chars.
- `/health` module list includes `CodePilot.Learning`.

## Static exercise checks

- **Single-choice:** compares the submitted option id with the server-side
  `answerKey`; returns correctness, feedback and explanation.
- **Code:** evaluates each declared regex requirement (200 ms timeout,
  culture-invariant) and returns per-requirement `{ id, label, satisfied }`.
  The response sets `staticCheck: true`; the UI tells the learner the code is
  **not executed**.
- **No execution:** no process, compiler, container, Docker socket or network
  access is involved. Real C# compilation belongs to the isolated execution
  milestone (ADR-0004) and must not be simulated.

## Frontend experience

- **Routing:** `src/CodePilot.Web/src/router.tsx` — History API router (no new
  dependency) with `Link`, `Navigate`, `matchPath`, query/path params.
- **Session/API:** `src/api/client.ts` (cookie credentials, `Accept-Language`,
  CSRF token cache/retry, RFC 9457 error mapping, 401 event) and
  `src/auth/AuthProvider.tsx` (identity only from `/api/v1/auth/me`; no tokens or
  credentials in browser storage).
- **Public pages:** landing, sign in, register, verify email (resend flow),
  forgot/reset password.
- **Learner shell (`AppShell`):** skip link to `<main id="main-content">`,
  static (non-sticky) header, primary nav, theme/language controls, account menu
  (profile/sign out). Protected routes redirect anonymous users to
  `/login?returnTo=...` (internal paths only); authenticated users without the
  `learner` role see an access-denied state.
- **Screens:** dashboard (continue learning, progress, path overview, empty/
  complete states), learning path (modules/lessons, status badges, coming soon),
  lesson (objectives, blocks, common mistakes, exercises, completion, next
  lesson), profile (account + learning summary + sign out), not found.
- **Exercise code editor (`CodeEditor`):** dependency-free component
  (`src/learning/CodeEditor.tsx`) wrapping a native `<textarea>`:
  - syntax-highlighted overlay (strings, comments, numbers, keywords, types,
    methods/identifiers, punctuation) with scroll-synchronized highlight layer,
    line-number gutter and monospace grid;
  - template toolbar that inserts the exercise's server-provided templates at the
    caret with proper newline handling, plus a Clear button;
  - filtered autocomplete `listbox` for C# keywords/types/snippets and exercise
    templates; opens while typing an identifier or with `Ctrl+Space`; Arrow
    Up/Down move the active option, Enter/Tab insert, Escape closes;
  - live `role="status"` **Next value** box above the editor previewing the
    active suggestion (insertable code + localized description) or the exercise
    hint when idle;
  - focus stays in the textarea; the editor is an input aid only and server-side
    static checks remain authoritative.
- **i18n:** `auth` and `learning` namespaces added (EN + TR, 12 locale files);
  all UI strings go through i18next; lesson content is localized by the API.
  `npm run i18n:check` validates all 6 namespaces × 2 locales.
- **Accessibility:** skip link (M39-4F-008 trigger fired and handled), page-level
  axe tests (jsdom) and real Chromium axe (first-slice 10 checks + editor
  follow-up 4 checks, 0 violations including color contrast), keyboard-tested
  skip link focus, 320–1440 responsive checks with 0 horizontal overflow
  (first-slice 75 checks + editor follow-up 12 checks). Manual
  screen-reader/OS-setting checks remain open (see
  `docs/audit/2026-12-24-m39-4f-a11y-audit.md` §E).

## Known limits

- Content is static/embedded; authoring/CMS workflow (draft/review/publish/archive)
  is future work.
- Code exercises are structural static checks, not compiled/executed.
- Progress stores viewed/completed timestamps only; mastery estimation, spaced
  repetition and learning-event analytics are future work.
- Development email verification still uses the log-only sender; a real provider
  is a deployment prerequisite.
