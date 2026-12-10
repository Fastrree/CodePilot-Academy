# Authorization Architecture

**Last updated:** 2026-12-10
**Related:** ADR-0008 (authentication), ADR-0010 (authorization), ADR-0001 (modular
monolith), `docs/architecture/authentication.md`, `docs/architecture/identity.md`,
`docs/architecture/api.md`

CodePilot Academy authorizes **server-side** and **deny-by-default**: an endpoint is
reachable anonymously only when it explicitly opts in. Decision-making (which roles may
call which endpoint) lives entirely in the backend; the frontend never decides.

## 1. Pieces

| Concern | Where |
|---|---|
| Policy names + role mapping + default/fallback policy | `src/CodePilot.Api/Authorization/AuthorizationPolicies.cs` |
| Registration (`AddCodePilotAuthorization`) | `src/CodePilot.Api/Authorization/AuthorizationExtensions.cs` |
| Current-user seam (`IUserContext`) | `src/CodePilot.Identity/IUserContext.cs` (abstraction), `src/CodePilot.Api/Identity/HttpUserContext.cs` (HTTP-bound implementation) |
| Endpoint access decisions | `Program.cs`, `Endpoints/AuthEndpoints.cs`, `Endpoints/ApiV1Endpoints.cs` |
| Test-only authorization probes | `src/CodePilot.Api/Endpoints/AuthorizationTestEndpoints.cs` |

## 2. Deny-by-default (fallback policy)

`AuthorizationPolicies.Configure` sets both `DefaultPolicy` and `FallbackPolicy` to
`RequireAuthenticatedUser`. The **fallback policy** is what makes authorization
deny-by-default: any endpoint that has *no* authorization metadata (no `AllowAnonymous`,
no explicit `RequireAuthorization`) requires an authenticated user.

Endpoints that actually exist are therefore in exactly one of three states:

1. **Explicitly anonymous** — `.AllowAnonymous()`.
2. **Explicitly protected** — `.RequireAuthorization(policy)` using a policy constant.
3. **Unmarked** — both `/api/v1/__test/authz/default` (test-only) and *future* endpoints;
   the fallback policy denies anonymous callers.

### Interaction with endpoint metadata and routing

- `AllowAnonymous()` always wins over the fallback policy (a deliberate, explicit opt-out).
- A named `RequireAuthorization(policy)` always wins over the fallback policy.
- Requests that match **no** endpoint must keep the routing contract (`404`), not become
  `401`. Because the fallback policy also applies to endpoint-less requests, an anonymous
  catch-all (`app.MapFallback(...)`, lowest precedence) returns the same `404`
  ProblemDetails as before. This keeps the `404` contract while still denying unmarked
  *endpoints*. Verified by `AuthorizationTests.UnmatchedRoute_StillReturns404_NotDefaultDeny401`.

## 3. Policy and role matrix

Roles are the approved Identity roles (`RoleNames`). Policies map to a single, exact
role; there is **no implicit role inheritance** (an administrator is not silently a
learner). Capabilities are additive: grant a capability by assigning its role explicitly.

| Policy | Requirement | `learner` | `content-editor` | `administrator` |
|---|---|---|:--:|:--:|:--:|
| `AuthenticatedUser` | any authenticated user | ✅ | ✅ | ✅ |
| `LearnerAccess` | `learner` role | ✅ | ❌ | ❌ |
| `ContentEditorAccess` | `content-editor` role | ❌ | ✅ | ❌ |
| `AdministratorAccess` | `administrator` role | ❌ | ❌ | ✅ |
| *FallbackPolicy* | any authenticated user | ✅ | ✅ | ✅ |

Rationale for no inheritance: hidden privilege inheritance is a common escalation
footgun, and inventing cross-role grants for domain features that do not exist yet would
be speculative. If a real need appears (e.g. administrators publishing curriculum), it is
handled by assigning the additional role, or by a documented ADR that introduces an
explicit composite policy.

## 4. Anonymous endpoint inventory

Every anonymous endpoint is listed here with its justification. "Anonymous by explicit
opt-in" means the endpoint carries `.AllowAnonymous()`.

| Endpoint | Access | Justification |
|---|---|---|
| `GET /health` | anonymous | Liveness; no database access; unchanged operational contract |
| `GET /healthz` | anonymous | Readiness; DB health check; unchanged operational contract |
| `GET /openapi/v1.json` | anonymous in **Development** only; `AuthenticatedUser` elsewhere | Developer convenience; the API surface is not public in production |
| `GET /api/v1/info` | anonymous | Non-sensitive service/version metadata (same class as health); preserves contract |
| `POST /api/v1/echo` | anonymous | Non-sensitive validation demo (no data access/persistence); scheduled for removal |
| `GET /api/v1/auth/antiforgery/token` | anonymous | Bootstraps the CSRF token/cookie for an as-yet anonymous client |
| `POST /api/v1/auth/register` | anonymous | Account creation is inherently pre-authentication |
| `POST /api/v1/auth/login` | anonymous | Authentication entry point (CSRF-protected) |
| `POST /api/v1/auth/verify-email` | anonymous | One-time capability token; no ambient cookie authority |
| `POST /api/v1/auth/resend-verification` | anonymous | Pre-authentication; uniform response; rate-limited |
| `POST /api/v1/auth/forgot-password` | anonymous | Pre-authentication; uniform response; rate-limited |
| `POST /api/v1/auth/reset-password` | anonymous | One-time capability token; rate-limited |
| `GET /api/v1/__fault` | anonymous | **Test-only**, mapped only when `Api:EnableFaultInjection=true` |
| `/api/v1/__test/authz/*` | test-only | Mapped only when `Api:EnableTestEndpoints=true`; excluded from OpenAPI |
| any unmatched route | anonymous | Catch-all returning `404` (routing contract), not an endpoint |

Protected endpoints:

| Endpoint | Policy |
|---|---|
| `GET /api/v1/auth/me` | `AuthenticatedUser` |
| `POST /api/v1/auth/logout` | `AuthenticatedUser` |
| `GET /openapi/v1.json` (non-Development) | `AuthenticatedUser` |
| `GET /api/v1/__test/authz/{authenticated\|learner\|content-editor\|administrator}` | matching policy |
| *any endpoint without metadata* | FallbackPolicy (`AuthenticatedUser`) |

## 5. 401 vs 403

The cookie handler disables HTML redirects: `OnRedirectToLogin` → `401`,
`OnRedirectToAccessDenied` → `403` (`ApiIdentityExtensions`). The authorization
middleware challenges (`401`) when the caller is not authenticated, and forbids (`403`)
when the caller is authenticated but lacks the required role. Verified by
`AuthorizationTests` (anonymous → 401; wrong role → 403).

## 6. `IUserContext`

`IUserContext` (`UserId`, `IsAuthenticated`, `Roles`) is the single seam application code
uses to learn who is calling. It is:

- **HTTP-agnostic** — the interface lives in `CodePilot.Identity` with no ASP.NET Core
  dependency, so HTTP-free application layers can depend on it.
- **Claim-derived** — `HttpUserContext` reads *only* the validated `ClaimsPrincipal`
  (`ClaimTypes.NameIdentifier`, `ClaimTypes.Role`). Identity is never taken from a request
  body, query string, route value, or client header.
- **Safe when anonymous** — `IsAuthenticated=false`, `UserId=null`, `Roles=[]`; invalid id
  claims yield `null` rather than throwing (unit-tested in `UserContextTests`).
- **Testable** — unit-tested directly and exercised end-to-end through the probe
  endpoints (which reflect the resolved context, proving it is not spoofable).

## 7. Ownership and user boundaries

No user-owned domain resources exist yet (no learner profiles beyond `/me`, no
submissions, no progress records), so **object-level authorization is N/A for this
milestone** — there is nothing to own. What *is* enforced today:

- Identity is derived from claims only; the caller cannot name another user
  (`AuthorizationTests.UserId_CannotBeSpoofedThroughQueryOrHeader`).
- `GET /api/v1/auth/me` returns only the caller's own safe profile; an anonymous caller
  gets `401` with no profile data.

Forward-looking rule (enforced when such resources arrive): an endpoint that returns or
mutates a user-owned object must perform an **explicit ownership check** on the object —
role membership alone is never sufficient. The pattern is: resolve the caller via
`IUserContext`, load the resource server-side, and compare the resource's owner to
`IUserContext.UserId` (query-level filter + post-fetch check), returning `403`/`404`
consistently. This is tracked as `CP-AUTH-007` (Partial).

## 8. Test-only authorization probes

`Api:EnableTestEndpoints` (default `false`) maps `/api/v1/__test/authz/*`. They are
excluded from OpenAPI and are **never part of the production surface**. They exist so the
policy matrix is proven over real HTTP (anonymous denial, per-role grant/deny, the
fallback policy, and context reflection). Tests enable them through
`TestApp.Create(..., settings: { ["Api:EnableTestEndpoints"] = "true" })`.

## 9. Out of scope

JWT/refresh tokens, MFA, OAuth/OIDC, resource/attribute-based policies, and tenant
isolation are not part of this milestone.
