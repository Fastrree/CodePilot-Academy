# Authentication (Cookie-based, ASP.NET Core Identity)

**Last updated:** 2026-12-10
**Related:** ADR-0001, ADR-0007, ADR-0008, `docs/architecture/identity.md`,
`docs/architecture/api.md`, `docs/architecture/authorization.md`,
`docs/security/threat-model.md`, `docs/operations/local-development.md`

Cookie-based authentication for the initial React SPA using ASP.NET Core Identity.
**JWT and refresh tokens are explicitly deferred** to a future ADR/milestone.

## Components and boundaries

- **`CodePilot.Identity`** (module) owns `ApplicationUser`, `RoleNames`, the Identity
  policy options (password/lockout/sign-in), and the email-sender abstraction
  (`IEmailSender`, `DevelopmentEmailSender`, `UnconfiguredEmailSender`).
- **`CodePilot.Api`** (composition root) registers the Identity EF stores against the
  single `CodePilotDbContext`, the application cookie, antiforgery, the email sender
  (by environment), and the rate-limiter policies
  (`src/CodePilot.Api/Identity/ApiIdentityExtensions.cs`).
- One PostgreSQL database and one `CodePilotDbContext` (ADR-0007); no second context.

## Endpoints

| Method | Route | Auth | CSRF | Purpose |
|---|---|---|---|---|
| GET | `/api/v1/auth/antiforgery/token` | anonymous | — | Issue CSRF token; set antiforgery cookie |
| POST | `/api/v1/auth/register` | anonymous | no | Register an **unverified** learner (uniform response) |
| POST | `/api/v1/auth/login` | anonymous | **yes** | Sign in (requires a **confirmed email**) |
| POST | `/api/v1/auth/logout` | required | **yes** | Sign out; clear cookie |
| GET | `/api/v1/auth/me` | required | — | Safe profile of the current user |
| POST | `/api/v1/auth/verify-email` | anonymous | no¹ | Confirm an email with a one-time token |
| POST | `/api/v1/auth/resend-verification` | anonymous | no¹ | Resend the confirmation (uniform response) |
| POST | `/api/v1/auth/forgot-password` | anonymous | no¹ | Request a password reset (uniform response) |
| POST | `/api/v1/auth/reset-password` | anonymous | no¹ | Complete a reset with a one-time token |

> ¹ The verification/reset endpoints carry an explicit one-time token and do not rely
> on ambient cookie authority, so antiforgery is not applied (see "CSRF" below). They
> are rate-limited and token-validated.

## Confirmed-email policy (M3.5 transition)

- `SignIn.RequireConfirmedEmail = true`. Login is only allowed for **confirmed**
  accounts; unconfirmed accounts receive the same uniform `401` (no distinguishing
  signal). Login does not increment lockout for unconfirmed accounts (the pre-sign-in
  check runs first).
- Registration still creates an **unverified** account and sends a confirmation email.
- **No user is silently marked verified.** Accounts created before this policy was
  enabled remain unverified and must confirm their email (via resend) before signing in.
- **Compatibility implication:** this is a behavior change from M3.4 — previously any
  registered account could sign in; now email confirmation is required.

## Email verification

- Token: `UserManager.GenerateEmailConfirmationTokenAsync` / `ConfirmEmailAsync`
  (ASP.NET Core Identity data-protection tokens; no custom crypto).
- The confirmation link is `{App:FrontendBaseUrl}/verify-email?userId=..&token=..`
  (URL-encoded). The SPA completes it via `POST /api/v1/auth/verify-email`.
- Invalid or expired tokens return a localized `400`; the account stays unverified.
- Repeated confirmation with a still-valid token is idempotent (the account stays
  verified; no unintended state transition).

## Password reset

- Token: `UserManager.GeneratePasswordResetTokenAsync` / `ResetPasswordAsync`.
- `POST /api/v1/auth/forgot-password` returns a **uniform `202`** for both existing and
  unknown accounts (no enumeration via status, body or avoidable timing).
- The reset link is `{App:FrontendBaseUrl}/reset-password?email=..&token=..`.
- The password is changed **only** when the token is valid; the password policy is
  enforced by Identity (violations return `400 ValidationProblemDetails`, invalid/expired
  tokens return `400`).

## Session revocation after password reset

- On success the endpoint calls `UserManager.UpdateSecurityStampAsync`.
- `SecurityStampValidatorOptions.ValidationInterval` is set to **zero**, so the cookie's
  security stamp is revalidated on every request and a password reset **immediately**
  invalidates existing cookies. **This behaviour is verified by
  `PasswordResetTests.PasswordReset_RevokesExistingSessions`** (a pre-reset cookie gets
  `401` on `/me` after the reset) — the claim is not made without that test.
- Trade-off: one extra user lookup per authenticated request. This can be tuned (raise the
  interval) if performance requires it.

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

## CSRF strategy

- Double-submit antiforgery (cookie + `X-CSRF-TOKEN` header) on the state-changing
  **cookie** endpoints: login and logout (`AntiforgeryValidationFilter`).
- **Anonymous token endpoints** (verify-email, resend, forgot, reset) are **not**
  antiforgery-protected: they do not rely on ambient cookie authority; the one-time
  token in the request body is the capability being proven. They are rate-limited and
  fully validated. CSRF ≠ CORS; CORS controls readable origins, not state changes.

## Client request sequence (SPA)

1. `GET /api/v1/auth/antiforgery/token` → cookie set, token returned (store in memory).
2. `POST /api/v1/auth/register` (no CSRF header).
3. Complete verification: open the emailed link → `POST /api/v1/auth/verify-email`.
4. `POST /api/v1/auth/login` with `X-CSRF-TOKEN` and credentials → cookie set.
5. `GET /api/v1/auth/me` (cookie sent automatically).
6. `POST /api/v1/auth/logout` with `X-CSRF-TOKEN`.
7. Forgot/reset: `POST /api/v1/auth/forgot-password`, then `POST /api/v1/auth/reset-password`.

## Email sender abstraction

- `IEmailSender` in `CodePilot.Identity`.
- **Development:** `DevelopmentEmailSender` logs the message body (including the
  verification/reset link) so it can be used for local testing. Development only.
- **Non-Development:** `UnconfiguredEmailSender` **fails safe** — it does not send, does
  not log the body or tokens, and does not claim delivery. Production delivery requires a
  separately approved provider integration (future milestone).

## Rate limiting and lockout

- Per-IP fixed-window rate limiting (configurable): login 10/min, register 5/min,
  verify 10/min, resend 3/min, forgot 3/min, reset 5/min → `429` ProblemDetails.
  Partition key is the server-observed remote address.
- Identity lockout (per account): 5 failed attempts → 15 min. Separate from rate limiting.

## Authorization boundary (M3.7)

Authorization is now **deny-by-default** with central policies; see
[`authorization.md`](authorization.md) and ADR-0010. In short:

- **Public** (explicit `AllowAnonymous`): registration, login, antiforgery bootstrap, the
  anonymous token endpoints, and the operational endpoints (`/health`, `/healthz`, and
  `/api/v1/info`).
- **Authenticated**: `/api/v1/auth/me` and `/api/v1/auth/logout` use the
  `AuthenticatedUser` policy; `/openapi/v1.json` requires authentication outside
  Development.
- Any endpoint without explicit metadata falls under the **fallback policy** and therefore
  requires an authenticated user.

## Security hardening (M3.6)

- **Cookie lifetime is 8 HOURS.** `Auth:Cookie:ExpireHours` (default `8`) is applied with
  `TimeSpan.FromHours(...)`; a persistent-auth-cookie test asserts an expiry ~8 hours
  ahead. (An earlier "8s" report was incorrect — seconds are never used.)
- **Data Protection keys are persisted in PostgreSQL** (`DataProtectionKeys` table,
  fixed application name `CodePilotAcademy`) so cookies and tokens survive restarts and
  multiple instances. See ADR-0009. Production must not use ephemeral keys.
- **Security-stamp revalidation is per-request** (`ValidationInterval = 0`) to make a
  password reset revoke existing cookies immediately. Trade-off: one user lookup per
  authenticated request; not lowered because the revocation requirement is tested.
- **CORS**: exact configured origins only, with `AllowCredentials`; no wildcard. Login is
  cross-origin from the SPA, so credentials are required, but only for trusted origins.
  Verified by CORS tests (allowed origin echoes the exact origin + credentials; a
  disallowed origin gets no CORS headers; preflight from an allowed origin succeeds).
- **Trusted proxy**: rate limiting partitions by the server-observed remote address.
  Behind a reverse proxy, `ForwardedHeaders` must be configured explicitly (and only for
  trusted proxies); `X-Forwarded-For`/`X-Real-IP` are never trusted by default.
- **Logging/redaction**: passwords, raw tokens, cookies, authorization headers, password
  hashes, security stamps and reset links never enter ordinary logs. Only the
  Development-only email sender logs the link (and only in Development).

### Production deployment requirements

1. **HTTPS** — `Secure` cookies require HTTPS.
2. **Database available and persistent** — Data Protection keys are stored there.
3. **Trusted proxy configuration** — for correct per-IP rate limiting behind a proxy.
4. **Approved email provider** — not configured in this milestone (fail-safe sender).
5. **Persistent key ring** — ensured by the DB key store; do not delete the
   `DataProtectionKeys` rows casually (it invalidates live sessions/tokens).

## Not in this milestone

JWT/refresh tokens, real SMTP/external email delivery, MFA, OAuth/social login, frontend
auth screens, and administrator provisioning. The role/policy framework is implemented in
M3.7 ([`authorization.md`](authorization.md)); resource/ownership authorization and tenant
isolation arrive with the domain modules.
