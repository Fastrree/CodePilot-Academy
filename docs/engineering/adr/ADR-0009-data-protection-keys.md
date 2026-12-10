# ADR-0009 — Data Protection key storage and production hardening

**Date:** 2026-12-10
**Status:** Accepted
**Deciders:** Engineering + Security
**Related:** ADR-0007 (database), ADR-0008 (authentication); `docs/architecture/authentication.md`

## Context

Authentication cookies, antiforgery tokens and Identity email/reset tokens are all
protected with ASP.NET Core **Data Protection**. By default the key ring is stored in a
user-profile/local directory, which is **ephemeral in containers** and not shared across
instances. If keys are lost on restart or differ between nodes, cookies and tokens become
invalid unexpectedly (forced logouts, broken verification/reset links). Production must
not rely on ephemeral keys. An external key store (Redis/Azure Blob) would be an
unapproved infrastructure dependency.

## Decision

1. **Persist Data Protection keys in the existing PostgreSQL database** via
   `Microsoft.AspNetCore.DataProtection.EntityFrameworkCore`:
   `services.AddDataProtection().SetApplicationName("CodePilotAcademy").PersistKeysToDbContext<CodePilotDbContext>()`.
2. `CodePilotDbContext` implements `IDataProtectionKeyContext` and exposes
   `DbSet<DataProtectionKey>`; a new table `DataProtectionKeys` is created by the
   `AddDataProtectionKeys` migration.
3. A **fixed application name** keeps the key ring stable across deployments.
4. **Security-stamp validation stays at `ValidationInterval = TimeSpan.Zero`** so a
   password reset revokes existing sessions immediately. This is a tested security
   requirement; it is not lowered for performance. The trade-off (one user lookup per
   authenticated request) is documented and can be raised later only with an explicit,
   tested decision.
5. Production deployment requirements are documented (HTTPS for `Secure` cookies,
   database availability for key storage, trusted-proxy configuration for rate-limit IPs).

## Alternatives

| Alternative | Why rejected |
|---|---|
| Default filesystem/user-profile keys | Ephemeral in containers; not shared across instances |
| Mounted persistent volume for keys | Environment-specific; not multi-instance safe without shared storage |
| Redis / Azure Blob key store | External infrastructure not approved in this milestone |
| Custom token cryptography | Forbidden; use Identity/Data Protection |

## Consequences

- (+) Cookies and tokens survive restarts and work across multiple instances.
- (+) No new external infrastructure; the existing database is reused.
- (−) Data Protection now depends on the database being reachable (key read/write).
- (−) Adds a `DataProtectionKeys` table; key rotation (Data Protection defaults) will
  invalidate older cookies/tokens at rotation time — expected and documented.
- Reversal cost: low-medium.

## Verification

- `DataProtectionTests.Keys_ArePersistedToTheDatabase` (key row exists).
- `DataProtectionTests.ProtectedPayload_IsReadable_AcrossApplicationInstances` (a payload
  protected by one instance is readable by another — proves shared persisted keys).
- `dotnet ef migrations has-pending-model-changes` clean; migration applies on a real
  PostgreSQL.

## Review

Engineering + Security, at the Phase 1 gate; revisit when a managed key store or key
rotation policy is introduced.