# API Foundations

**Last updated:** 2026-12-25
**Related:** ADR-0001, ADR-0002, `docs/architecture/overview.md`

The API foundations established in Milestone 3 / M3.3. Authentication endpoints are
**not** part of this milestone (M3.4+).

## Structure and versioning

- Feature endpoints live under the versioned route group **`/api/v1`**
  (`app.MapGroup("/api/v1")`).
- Operational endpoints stay at the root: `GET /health` (liveness, no database) and
  `GET /healthz` (readiness, includes the database check).
- Minimal APIs with **typed results** (`TypedResults`) and endpoint groups.
- Current endpoints: `GET /api/v1/info`, `POST /api/v1/echo` (both non-sensitive),
  the authentication endpoints under `/api/v1/auth` (`authentication.md`) and the
  learner-only learning endpoints under `/api/v1/learning` (`learning.md`).

## Error handling (RFC 9457)

- `builder.Services.AddProblemDetails()` + a centralized `IExceptionHandler`
  (`GlobalExceptionHandler`) registered via `AddExceptionHandler<>` and enabled with
  `app.UseExceptionHandler()`.
- **Unhandled exceptions** return a safe `500` ProblemDetails response with a generic
  title; **no** stack traces, exception messages, file paths, database details, or
  secrets are exposed. The full exception is logged server-side with the correlation id.
- `app.UseStatusCodePages()` produces ProblemDetails for error status codes without a
  body (for example `404`).
- Every ProblemDetails response carries a `traceId` (the request correlation id), set
  through `ProblemDetailsOptions.CustomizeProblemDetails`.
- Content type: `application/problem+json`.

Example (production-safe 500):

```json
{
  "type": "https://datatracker.ietf.org/doc/html/rfc9457",
  "title": "An unexpected error occurred.",
  "status": 500,
  "traceId": "9f2c1b7a4e6d4c3f9a1b2c3d4e5f6071"
}
```

## Validation

- Request DTOs use **DataAnnotations**; endpoints opt in with
  `.AddEndpointFilter<ValidationFilter>()`.
- `ValidationFilter` validates annotated, non-simple arguments and returns
  `ValidationProblemDetails` (`400`, `application/problem+json`) with an `errors`
  dictionary (field → messages). No internal details are exposed.
- **FluentValidation was evaluated and not adopted** at this stage: the current rules
  are simple, and a validation framework would be a dependency added for appearance
  rather than need. Revisit when rule complexity grows.

Example (validation 400):

```json
{
  "type": "https://tools.ietf.org/html/rfc9110#section-15.5.1",
  "title": "One or more validation errors occurred.",
  "status": 400,
  "errors": { "Name": ["The Name field is required."] }
}
```

## Correlation and logging

- `CorrelationIdMiddleware` reads a safe `X-Correlation-ID` header (ASCII letters,
  digits, `-`, `_`, `.`, ≤128 chars) or generates one; it echoes the value in the
  response header, stores it on the request, uses it as the ProblemDetails `traceId`,
  and adds it to the logging scope.
- Logging uses structured message templates and never logs credentials, tokens,
  cookies, authorization headers, or sensitive personal data.

## Localization

- API-level localization with `AddLocalization()` + `UseRequestLocalization()`.
- Default (deterministic) language: **`en`**. Supported: **`en`, `tr`**.
- Selection follows `Accept-Language`; **unsupported languages fall back to `en`**.
- Messages use `IStringLocalizer<SharedResource>` with `SharedResource.resx` (English)
  and `SharedResource.tr.resx` (Turkish). This is the foundation for future Identity
  error messages; frontend localization is out of scope here.

## OpenAPI

- `AddOpenApi()` + `MapOpenApi()`; the document is served at **`/openapi/v1.json`**.
- **Access:** anonymous in **Development**; it requires an authenticated user
  (`AuthenticatedUser` policy) in every other environment.
- Endpoint metadata (`WithName`, `WithSummary`, `Produces<T>`,
  `ProducesValidationProblem`) is documented. The internal fault-injection endpoint and the
  test-only authorization probes are excluded. No sensitive internal information is included.

## Request pipeline order

1. `CorrelationIdMiddleware`
2. `UseExceptionHandler()` (centralized errors)
3. `UseStatusCodePages()` (ProblemDetails for status codes)
4. `UseRequestLocalization()`
5. `UseRateLimiter()`
6. `UseCors()`
7. `UseAuthentication()`
8. `UseAuthorization()` (deny-by-default fallback policy; see [`authorization.md`](authorization.md))
9. Endpoints (`/health`, `/healthz`, `/api/v1`, OpenAPI; test-only endpoints when enabled)
10. Anonymous fallback catch-all → `404` for unmatched routes (preserves the routing contract)

## Authorization

Authorization is **deny-by-default** with central policies and a `IUserContext` seam; see
[`authorization.md`](authorization.md) and ADR-0010. Policies: `AuthenticatedUser` (used on
`/api/v1/auth/me` and `/api/v1/auth/logout`) plus `LearnerAccess`, `ContentEditorAccess`,
`AdministratorAccess` for role-gated endpoints. Endpoints that stay anonymous do so
**explicitly** (`.AllowAnonymous()`), never by omission.

## Authentication endpoints

Cookie-based authentication is implemented in Milestones 3.4–3.5: registration, login,
logout, current user, antiforgery bootstrap, **email verification** (verify/resend) and
**password reset** (forgot/reset). Email confirmation is required for sign-in. See
[`authentication.md`](authentication.md) for the endpoints, cookie/CSRF configuration,
session revocation and the client sequence. MFA, OAuth and JWT/refresh remain out of scope;
real email delivery requires an approved provider (later step).
