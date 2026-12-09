# ADR-0008 — Authentication, session and CSRF architecture

**Date:** 2026-12-10
**Status:** Accepted
**Deciders:** Engineering + Security
**Related:** ADR-0001 (modular monolith), ADR-0002 (stack), ADR-0006 (solution layout),
ADR-0007 (database); `docs/architecture/authentication.md`

## Context

The product needs authentication for the initial React SPA, with secure defaults and a
path for future (non-browser) API clients. Decisions must cover: the identity store, the
session mechanism, CSRF for cookie sessions, account-enumeration resistance, brute-force
protection, and the module/dependency boundary. There is one database and one
`CodePilotDbContext` (ADR-0007).

## Decision

1. **Identity:** ASP.NET Core Identity with **Guid** keys, stored in the single
   `CodePilotDbContext` (`IdentityDbContext<ApplicationUser, IdentityRole<Guid>, Guid>`).
   The `CodePilot.Identity` module owns the user/role types and Identity options; the
   composition root (`CodePilot.Api`) registers the EF stores, the cookie and antiforgery.
   **`CodePilot.Identity` must not reference `CodePilot.Database`.**
2. **Cookie-first session** (`CodePilot.Auth`): `HttpOnly`, `Path=/`, `SameSite=Lax` by
   default, `Secure` in production, 8-hour sliding expiration. Redirects to HTML login
   pages are **disabled**; API clients receive `401`/`403` status codes.
3. **CSRF:** antiforgery double-submit (cookie + `X-CSRF-TOKEN` header) validated on the
   state-changing cookie endpoints, including **login** and logout.
4. **Enumeration resistance:** registration returns a uniform `202` for success and
   duplicate; login returns a uniform `401` for invalid password / unknown account /
   locked account.
5. **Brute-force protection:** per-IP fixed-window rate limiting (separate from) Identity
   account lockout.
6. **JWT/refresh tokens are deferred** to a future ADR/milestone.
7. **Default-deny authorization direction:** future API endpoints require authorization
   unless explicitly public; the global fallback authorization policy is added in M3.7.

## Alternatives

| Alternative | Why rejected |
|---|---|
| JWT stored in `localStorage` | Readable by JavaScript → XSS token theft |
| JWT in memory only | Loses session on reload; adds refresh complexity now |
| `AddIdentity` default cookie with MVC redirects | Redirects API clients to HTML login pages (401→302) |
| Server session store (no cookie) | Extra infrastructure; cookie is sufficient for one SPA |
| Skip CSRF (rely on CORS) | CORS ≠ CSRF; login CSRF and cookie state changes remain exploitable |
| Custom password hashing | Reinvents security-sensitive code; Identity is vetted |

## Consequences

- (+) Secure, standards-aligned cookie session; no tokens exposed to JavaScript.
- (+) CSRF protection on login and logout; strong enumeration and brute-force posture.
- (+) Clean module boundary; the Identity module has no dependency on Database.
- (−) Browser clients rely on cookies; **production requires HTTPS** (`Secure` cookies).
- (−) A second session mechanism (tokens) will be needed for non-browser clients later.
- Reversal cost: medium.

## Verification

- Integration tests (isolated PostgreSQL): registration (uniform/duplicate), password
  policy, login (valid/generic failure/lockout), logout, `/me` (401/200, safe fields),
  role assignment, CSRF issuance/validation/rejection, cookie attributes (dev/prod),
  rate limiting; plus regression of health/API/DB tests. See
  `tests/CodePilot.Api.Tests`.

## Review

Engineering + Security, at the Phase 1 gate; revisit when JWT/refresh or the
authorization policy framework (M3.7) is implemented.
