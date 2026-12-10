# ADR-0010 — Authorization architecture (deny-by-default, central policies, user context)

**Date:** 2026-12-10
**Status:** Accepted
**Deciders:** Engineering + Security
**Related:** ADR-0008 (authentication), ADR-0001 (modular monolith), ADR-0006
(solution layout); `docs/architecture/authorization.md`, `docs/architecture/authentication.md`

## Context

M3.4–M3.6 delivered cookie authentication, CSRF, rate limiting and Data Protection
hardening. Authorization, however, was minimal: only `GET /me` and `POST /logout`
required authentication, several endpoints were anonymous **by omission** (no explicit
metadata), there was no central policy layer, and there was no HTTP-agnostic way for
application code to learn the current user's identity.

The product needs a server-side authorization foundation that is safe by default for the
endpoints that arrive in later phases, without inventing permissions for features that do
not exist yet, and without breaking the existing routing/operational contracts.

## Decision

1. **Deny-by-default via the fallback policy.** `DefaultPolicy` and `FallbackPolicy` are
   both `RequireAuthenticatedUser`. Any endpoint without authorization metadata requires an
   authenticated user.
2. **Explicit access decisions.** Every existing endpoint states its access explicitly:
   `.AllowAnonymous()` or `.RequireAuthorization(<policy>)`. Nothing relies on omission any
   more.
3. **Central policies.** `AuthorizationPolicies` is the single source of truth for policy
   names and their role mapping: `AuthenticatedUser`, `LearnerAccess`,
   `ContentEditorAccess`, `AdministratorAccess`. Endpoints reference constants — no
   scattered role string literals, no custom handlers.
4. **No implicit role inheritance.** Each role policy requires exactly its role; roles are
   additive and granted explicitly. This avoids hidden escalation paths and speculative
   cross-role grants.
5. **`IUserContext` seam.** A HTTP-agnostic interface (`CodePilot.Identity`) exposes
   `UserId`/`IsAuthenticated`/`Roles`; the HTTP-bound implementation
   (`CodePilot.Api/Identity/HttpUserContext`) derives identity **only** from the validated
   `ClaimsPrincipal`.
6. **Routing contract preserved.** Because the fallback policy also applies to
   endpoint-less requests, an anonymous catch-all returns `404` for unmatched routes, so
   default-deny never turns a `404` into a `401`.
7. **401/403 discipline.** Not authenticated → `401`; authenticated but unauthorized →
   `403` (the cookie handler's redirect events map to these status codes).
8. **Test-only probes.** A config-gated (`Api:EnableTestEndpoints`, default `false`) probe
   group proves the policy matrix over real HTTP and is excluded from OpenAPI and from the
   production surface.

## Alternatives

| Alternative | Why rejected |
|---|---|
| `.RequireAuthorization()` per endpoint without a fallback policy | Fails open: a new endpoint that forgets metadata is anonymous |
| Fallback policy without preserving `404` for unmatched routes | Breaks the versioning/routing contract (unknown paths become `401`) |
| Custom `IAuthorizationHandler`s / permission strings | Unnecessary for role checks; invents abstractions with no current need |
| Role hierarchy (administrator implies learner/editor) | Hidden inheritance; speculative cross-role grants for nonexistent features |
| `IUserContext` in the API project only | Would force HTTP-free application layers to depend on ASP.NET Core, or duplicate the seam |
| Identity from request body/query/header | Client-controlled identity is a spoofing vulnerability |
| Test-only probe endpoints in production | Expands the attack surface; gated off by default instead |

## Consequences

- (+) New endpoints are protected unless they opt out explicitly.
- (+) Policy/role knowledge is centralized and testable; no string drift.
- (+) HTTP-free application layers get a clean identity seam.
- (−) The fallback policy requires an anonymous catch-all to keep `404` semantics; this
  must be maintained when the routing pipeline changes.
- (−) Role checks remain coarse until resource/ownership rules arrive; object-level
  authorization is still the responsibility of each future resource endpoint.
- Reversal cost: low (remove the fallback policy and the catch-all).

## Verification

- `AuthorizationTests` (real HTTP, isolated PostgreSQL): anonymous denial; unmatched route
  still `404`; explicit `AllowAnonymous` reachable; health/info contracts unchanged; OpenAPI
  anonymous in Development and `AuthenticatedUser` elsewhere; learner/editor/administrator
  policy grant and deny; no implicit inheritance; role-less users denied role policies;
  `userId` not spoofable via query/header; `/me` does not leak; anonymous auth endpoints
  remain reachable.
- `AuthorizationPolicyTests`: policy definitions and role relationships, including
  anonymous, role-less, and unknown-role claims, plus provider registration and a non-null
  fallback policy.
- `UserContextTests`: anonymous/absent-context safety and claim-derived identity.
- Regression: M3.4–M3.6 suites re-run green; build `0/0`; migration drift clean.

## Review

Engineering + Security, at the Phase 1 gate. Revisit when resource/ownership authorization
(domain modules) or tenant isolation is introduced, and if a composite/hierarchy policy is
ever justified by a concrete requirement.
