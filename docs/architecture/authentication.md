# Authentication (Cookie-based, ASP.NET Core Identity)

**Last updated:** 2026-12-10
**Related:** ADR-0001, ADR-0007, `docs/architecture/identity.md`,
`docs/architecture/api.md`, `docs/security/threat-model.md`

Milestone 3.4 provides **cookie-based authentication** for the initial React SPA
using ASP.NET Core Identity. **JWT and refresh tokens are explicitly deferred** to a
future ADR/milestone.

## Components and boundaries

- **`CodePilot.Identity`** (module) owns `ApplicationUser`, `RoleNames`, and the
  Identity policy options (password/lockout/sign-in).
- **`CodePilot.Api`** (composition root) registers the Identity EF stores against the
  single `CodePilotDbContext`, the application cookie, and antiforgery
  (`src/CodePilot.Api/Identity/ApiIdentityExtensions.cs`).
- One PostgreSQL database and one `CodePilotDbContext` (ADR-0007); no second context.

## Endpoints

| Method | Route | Auth | CSRF | Purpose |
|---|---|---|---|---|
| GET | `/api/v1/auth/antiforgery/token` | anonymous | — | Issue CSRF token; set antiforgery cookie |
| POST | `/api/v1/auth/register` | anonymous | no | Register a learner (uniform response) |
| POST | `/api/v1/auth/login` | anonymous | **yes** | Sign in; set authentication cookie |
| POST | `/api/v1/auth/logout` | required | **yes** | Sign out; clear cookie |
| GET | `/api/v1/auth/me` | required | — | Safe profile of the current user |

`/health` and `/healthz` remain at the root (unchanged).

## Registration

- Accepts only `email`, `password`, `displayName`, `preferredLanguage` (`en`/`tr`,
  default `en`).
- Enforces the configured password policy; new users get **only the `learner` role**.
- Does **not** claim email verification; email is unconfirmed.
- **Enumeration resistance:** success and duplicate both return `202 Accepted` with
  the same body. Only locally verifiable problems (invalid fields, password policy)
  return `400 ValidationProblemDetails`.

## Login

- `PasswordSignInAsync(..., lockoutOnFailure: true)`.
- **Uniform failure:** wrong password, unknown account, locked account and
  not-allowed all return `401` with `"Invalid email or password."` — no distinguishing
  signals.
- `LastLoginAtUtc` is updated **only** after a successful sign-in.
- Passwords are never logged.

## Logout

- `SignInManager.SignOutAsync()` clears the authentication cookie.
- Requires an authenticated session **and** a valid CSRF token.

## Current user (`/me`)

Returns only: `userId`, `email`, `displayName`, `preferredLanguage`, `roles`.
The `ApplicationUser`/Identity entity is never serialized.

## Cookie configuration (`ConfigureApplicationCookie`)

| Attribute | Value | Notes |
|---|---|---|
| Name | `CodePilot.Auth` (configurable) | `Auth:Cookie:Name` |
| HttpOnly | `true` | not readable by JavaScript |
| Path | `/` | |
| SameSite | `Lax` (default) | `Auth:Cookie:SameSite`; `None` requires `Secure` |
| Secure | Production: `Always`; Development: `SameAsRequest` | HTTPS required in production |
| Expiration | 8 hours (configurable) | `Auth:Cookie:ExpireHours` |
| Sliding | `true` (configurable) | `Auth:Cookie:SlidingExpiration` |
| Redirects | disabled | API clients get `401`/`403`, never HTML login redirects |

**Origin arrangement:** in development the SPA (`http://localhost:5173`) and API
(`http://localhost:5080`) are the **same site** (localhost), so `SameSite=Lax` works
with cross-origin (credentialed) CORS. Production is assumed same-site; if the SPA and
API are ever served from different registrable domains, use `SameSite=None` **with**
`Secure` and exact trusted CORS origins. Credentialed CORS never uses wildcard origins.

## CSRF strategy (double-submit)

- `AddAntiforgery` sets `HeaderName = X-CSRF-TOKEN` and a `CodePilot.Antiforgery`
  cookie (HttpOnly; `Secure` on HTTPS).
- State-changing cookie endpoints (login, logout) validate the token via
  `AntiforgeryValidationFilter` (`IAntiforgery.ValidateRequestAsync`) and return
  `400` ProblemDetails when the token is missing or invalid.
- Login is protected too, so unauthenticated state-changing requests are covered
  (login CSRF), not only already-authenticated requests.
- CSRF is **not** CORS: CORS controls which origins may read responses; CSRF tokens
  authorize the state change itself.

### Client request sequence (SPA)

1. `GET /api/v1/auth/antiforgery/token` → cookie set, token returned; store the
   token in memory (not localStorage).
2. `POST /api/v1/auth/register` (no CSRF header needed).
3. `POST /api/v1/auth/login` with `X-CSRF-TOKEN: <token>` and credentials →
   authentication cookie set (`HttpOnly`).
4. `GET /api/v1/auth/me` (cookie sent automatically).
5. `POST /api/v1/auth/logout` with `X-CSRF-TOKEN` (re-fetch the token if it expired).

## Rate limiting and lockout

- **Per-IP fixed-window rate limiting** (`AddApiRateLimiting`) on login (default
  10/min) and register (default 5/min; configurable) → `429` ProblemDetails. The
  partition key is the server-observed remote address, not client-supplied headers.
- **Identity lockout** (per account): `MaxFailedAccessAttempts = 5`, lockout 15 min.
- The two are conceptually separate: rate limiting protects the endpoint; lockout
  protects the account.

## Authorization boundary

- Public: registration, login, antiforgery bootstrap.
- Authenticated: `/me`; logout requires an authenticated session.
- **Intended direction:** future API endpoints default to **deny** (require
  authorization) unless explicitly public. The global fallback authorization policy is
  implemented in **M3.7**; this milestone does not make all endpoints public.

## Not in this milestone

JWT/refresh tokens, password reset, email verification, SMTP, MFA, OAuth/social
login, frontend auth screens, the full role/permission policy framework, and
administrator provisioning.
