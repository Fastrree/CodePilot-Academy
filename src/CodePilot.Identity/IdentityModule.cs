namespace CodePilot.Identity;

/// <summary>
/// Namespace anchor and stable seam for the Identity module (users, roles,
/// authentication and authorization). This is the M3.1 skeleton: it contains no
/// behavior yet. The concrete setup (ApplicationUser, Identity stores, auth
/// endpoints) arrives in M3.2+ and is documented in ADR-0008 (once written).
///
/// Dependency direction: <c>CodePilot.Database</c> references this module (the
/// DbContext hosts the Identity stores); this module must never reference
/// <c>CodePilot.Database</c> (no cycle). Enforced by
/// <c>scripts/architecture/check-dependencies.mjs</c>.
/// </summary>
public static class IdentityModule
{
    /// <summary>Stable module identifier used for diagnostics and health output.</summary>
    public const string Name = "CodePilot.Identity";
}
