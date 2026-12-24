# Local Development

How to run CodePilot Academy locally: database (PostgreSQL + EF Core), API and
frontend, including the first learner experience (register/verify/sign in,
learning path, lessons, static exercises and progress).

## Prerequisites

- .NET SDK 10.0.4xx (see `global.json`)
- Node.js 24+ (frontend)
- Docker Desktop (for the local PostgreSQL container)

## 1. Start the database

```sh
cp .env.example .env          # then set POSTGRES_PASSWORD in .env
docker compose up -d db
```

The database is reachable at `127.0.0.1:5432` only (never exposed to the
network). The password lives only in `.env`, which is git-ignored.

## 2. Configure the connection string

The API reads `ConnectionStrings:CodePilot` from configuration. Secrets are
never committed; provide the connection string through the environment:

```powershell
$env:ConnectionStrings__CodePilot = "Host=localhost;Port=5432;Database=codepilot;Username=codepilot;Password=<your .env password>"
```

The API fails fast at startup if this is missing.

## 3. Apply migrations

Migrations are a **controlled step** — they are never applied automatically at
application startup.

```powershell
dotnet tool restore
dotnet ef database update --project src/CodePilot.Database
```

Check for model/migration drift:

```powershell
dotnet ef migrations has-pending-model-changes --project src/CodePilot.Database
```

Migrations in this repository:

- `InitialCreate` — infrastructure `schema_info` table.
- `AddIdentitySchema` — ASP.NET Core Identity tables + role seed (`learner`,
  `content-editor`, `administrator`). No user accounts are seeded.
- `AddDataProtectionKeys` — persisted Data Protection key ring.
- `AddLessonProgress` — per-user `lesson_progress` table (viewed/completed
  timestamps, FK to `AspNetUsers`, index for last-viewed lookup). See
  [`../architecture/learning.md`](../architecture/learning.md).

## 4. Run the API

```powershell
dotnet run --project src/CodePilot.Api
# GET http://localhost:5080/health   -> liveness (no database)
# GET http://localhost:5080/healthz  -> readiness (includes the database check)
```

`/healthz` returns `503`/`Unhealthy` when the database is unavailable.

## 5. Run the tests

The always-on suite runs without a database. The database integration tests run
when `CODEPILOT_TEST_POSTGRES` is set:

```powershell
$env:CODEPILOT_TEST_POSTGRES = "Host=localhost;Port=5432;Database=codepilot;Username=codepilot;Password=<your .env password>"
dotnet test CodePilot.sln -c Release
```

Without the variable, those tests are reported as **skipped** (not failed).

## 6. Run the frontend

```powershell
cd src\CodePilot.Web
npm ci
npm run dev
# http://localhost:5173  (API base URL defaults to http://localhost:5080)
```

The frontend includes the public landing/auth pages and the authenticated learner
experience (`/app`, `/app/learn`, `/app/learn/:slug`, `/app/profile`). The
development-only design-system showcase remains available at `/?showcase`.

## 7. Email verification and password reset (development)

No real email provider is configured. In **Development** a log-only sender is used, so
generated links are available for local testing without exposing them in API responses.

1. `POST /api/v1/auth/register` (or the `/register` screen) → the confirmation link is
   written to the application log as `[DEV EMAIL — NOT SENT] To=... Subject=... Body=...`
   followed by `http://localhost:5173/verify-email?userId=..&token=..`.
2. Complete verification: open the link (the `/verify-email` screen confirms it), or
   call `POST /api/v1/auth/verify-email` with `{ "userId": "...", "token": "..." }`.
3. `POST /api/v1/auth/forgot-password` → the reset link is logged; complete on
   `/reset-password` or with `POST /api/v1/auth/reset-password`
   `{ "email": "...", "token": "...", "newPassword": "..." }`.
4. Login requires a **confirmed** account (`RequireConfirmedEmail = true`).
5. After sign-in, learning endpoints live under `/api/v1/learning` (learner role,
   CSRF-protected mutations); see [`../architecture/learning.md`](../architecture/learning.md).
   Code exercises are checked statically — no C# is compiled or executed yet.

**Production:** no provider is integrated in this milestone. The fail-safe sender does
**not** send and does **not** log tokens; production email delivery requires an approved
provider integration (later step). Raw tokens are never returned by the API.

## Security notes

- Connection strings and passwords are **never** committed; `.env` is ignored.
- The database port is bound to loopback only.
- **Least privilege (evaluation):** the local development container uses a single
  owner role (`codepilot`) because it must run migrations (DDL). For production,
  use **two roles**: a migration/owner role (DDL, used only by the deploy step)
  and a restricted runtime role (DML on the application schema only). Do not run
  the application with a superuser.
- Production migrations must run through the controlled deploy step, not at
  application startup.

## Troubleshooting

- **Docker daemon not running:** start Docker Desktop; `docker info` must succeed.
- **`dotnet` build fails with an SDK error on this Windows machine:** a stale
  `MSBuildSDKsPath` environment variable may point at a non-installed SDK. Clear
  it for the session: `Remove-Item Env:MSBuildSDKsPath`.
- **`/healthz` is Unhealthy:** the database is down or the connection string is
  wrong; confirm the container is healthy (`docker compose ps`) and that
  `ConnectionStrings__CodePilot` is set.
