# Threat Model

**Last updated:** 2026-12-09
**Method:** STRIDE + DREAD over the system's assets and trust boundaries.
**Related:** [`../engineering/adr/ADR-0004-isolated-code-execution.md`](../engineering/adr/ADR-0004-isolated-code-execution.md),
`../engineering/adr/ADR-0003-ai-provider-abstraction.md`, [`data-inventory.md`](data-inventory.md)

> This is a living document. Update it when a new external integration, data
> category, or trust boundary is introduced.

## 1. Assets

| Asset | Why it matters |
|---|---|
| Learner accounts & credentials | Account takeover |
| Learner progress, assessments, submissions | Sensitive personal learning data |
| Learner-submitted code | Untrusted; potential attack vehicle |
| Execution sandbox & host | Arbitrary code execution surface |
| AI provider credentials | Cost, data leakage, abuse |
| Curriculum & question bank (incl. answer keys) | Integrity of learning/assessment |
| Application database | Full data compromise if breached |

## 2. Trust boundaries

1. **Browser ↔ API** — untrusted client; server enforces authorization.
2. **API ↔ Execution service** — untrusted code; strong isolation required.
3. **API ↔ AI provider** — third-party; data minimization and prompt-injection risk.
4. **User ↔ User** — strict data isolation.
5. **User content (code, uploaded text, retrieved docs) ↔ system rules** — treated
   as untrusted input; no instruction following.

## 3. Key threats (STRIDE summary)

### Spoofing
- Token theft/replay → short-lived sessions, secure reset, brute-force limits.

### Tampering
- Client-side tampering with scores/grades/ownership → all totals and ownership
  verified server-side; IDs never trusted from the client.

### Repudiation
- Disputed admin/curriculum changes → audit logging for important operations.

### Information disclosure
- Cross-user data access (IDOR/BOLA) → server-side authorization on every resource.
- Answer keys / hidden tests exposed → never sent to the client.
- Secrets/PII in logs or to AI providers → redaction, minimization.

### Denial of service
- Abuse of the execution service → rate limits, resource caps, queueing.
- Expensive AI usage → per-user rate limits and cost tracking.

### Elevation of privilege
- Learner → editor → admin escalation → role checks server-side, tested.
- Sandbox escape → separation, non-root, no host secrets, no Docker socket,
  network disabled by default; stronger isolation (gVisor/Firecracker) evaluated.

### Prompt injection (AI-specific)
- Malicious code/documents attempting to override system rules or invoke
  unauthorized tools → retrieved content and user code treated as untrusted;
  typed tool schemas, authorization, and confirmation for consequential actions.

## 4. Highest-risk surfaces and mitigations

| Surface | Mitigation |
|---|---|
| Arbitrary code execution | ADR-0004: isolated, limited, network-off, ephemeral, audited |
| AI tool calling | Typed schemas + server-side authorization + confirmation + audit |
| Authentication | Secure hashing, secure sessions, rate limiting, verification |
| User data isolation | Server-side checks; deny by default; dedicated tests |
| Secrets | Server-side only; scanning; rotation |

## 4b. Authentication controls (Milestone 3.4)

| Threat | Control |
|---|---|
| Credential stuffing / brute force | Per-IP rate limiting on login/register (`429`) + Identity lockout (5 failures → 15 min) |
| Account enumeration | Uniform registration acknowledgement; uniform `401` login failure (invalid password / unknown account / locked) |
| CSRF on cookie session | Antiforgery double-submit (cookie + `X-CSRF-TOKEN` header) on login and logout |
| Session/token theft (XSS) | `HttpOnly` cookie (not readable by JS); no tokens in browser storage; `Secure` + `SameSite` |
| Cookie interception | `Secure` in production (HTTPS required); `SameSite=Lax` by default |
| Password compromise | Identity hashing (PBKDF2); passwords never logged or returned |
| Sensitive-field leakage | `/me` returns only `userId`, `email`, `displayName`, `preferredLanguage`, `roles` |
| Timing oracle | Identity performs a dummy hash for unknown accounts (`SignInManager`) |

Deferred to later milestones: JWT/refresh, MFA, and OAuth. Email verification and password
reset arrived in M3.5; the default-deny role/policy framework arrived in M3.7 (see §4e).

## 4c. Email verification and password reset (Milestone 3.5)

| Threat | Control |
|---|---|
| Account enumeration (forgot-password) | Uniform `202` for existing and unknown accounts (status, body, timing) |
| Token brute force / abuse | Per-IP rate limiting on verify/resend/forgot/reset; Identity tokens are high-entropy and time-limited |
| Token leakage in logs | Tokens logged **only** by the Development-only sender; the production sender never logs the body/tokens and never claims delivery |
| Token in API responses | Verify/reset responses contain no tokens (verified by tests) |
| Expired/invalid token | Rejected with a localized `400`; no state change |
| Token reuse | Confirmation is idempotent (no unintended transition); reset changes the password only with a valid, unconsumed token |
| Session fixation after reset | Security stamp revalidated on every request (`ValidationInterval = 0`) → existing cookies are invalidated immediately (verified by test) |
| Silent verification | No account is ever marked verified without successful token validation |

Production email delivery is **not** configured in this milestone; the fail-safe sender
requires a separately approved provider integration.

## 4d. Hardening (Milestone 3.6)

| Threat | Control |
|---|---|
| Ephemeral Data Protection keys (restart/instance) | Keys persisted in PostgreSQL (`DataProtectionKeys`), fixed application name (ADR-0009); verified by cross-instance test |
| Session survives password reset too long | Security stamp revalidated every request (`ValidationInterval = 0`); verified by test |
| Cross-origin credential abuse | Exact CORS origins + credentials; no wildcard; verified by CORS tests |
| Incorrect cookie lifetime | 8 **hours** (verified by a persistent-cookie expiry test), not seconds |
| Rate-limit IP spoofing | Server-observed remote address; trusted proxy must be configured explicitly |
| Token/hash/secret leakage in logs | Redaction; only the Development sender logs links (Development only) |

## 4e. Authorization (Milestone 3.7)

| Threat | Control |
|---|---|
| Privilege escalation (learner → editor → admin) | Server-side role policies (`AuthenticatedUser`/`LearnerAccess`/`ContentEditorAccess`/`AdministratorAccess`); exact-role mapping with no implicit inheritance; verified by `AuthorizationTests` + `AuthorizationPolicyTests` |
| Endpoint accidentally left public | Deny-by-default fallback policy; every anonymous endpoint is an explicit, documented `AllowAnonymous` (inventory in `docs/architecture/authorization.md`) |
| Identity spoofing via request data | `IUserContext` derives identity **only** from the validated `ClaimsPrincipal`; a query/header spoof test proves it is ignored |
| Route enumeration / routing-contract regression | Default-deny does not turn `404` into `401`; an anonymous catch-all preserves `404` for unmatched routes (verified by test) |
| Anonymous data leakage | `/me` for an anonymous caller returns `401` with no profile; only non-sensitive operational endpoints stay anonymous |
| Test endpoints exposed in production | Authorization probes are gated by `Api:EnableTestEndpoints` (default `false`) and excluded from OpenAPI |
| Silent authorization failure | `401` (unauthenticated) and `403` (authenticated, unauthorized) are distinct and test-verified; authorization failures are logged by the framework without secrets |

## 5. Out of scope / limits

- Third-party providers' internal infrastructure is not assessed; the integration
  boundary is.
- Legal/compliance is supported by technical controls; formal review is separate.
