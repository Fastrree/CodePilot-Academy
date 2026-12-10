using CodePilot.Identity;
using Microsoft.AspNetCore.Authorization;

namespace CodePilot.Api.Authorization;

/// <summary>
/// The single, central source of truth for authorization policy names and their
/// role relationships. Endpoints must reference these constants — never scattered
/// string literals or ad-hoc <c>RequireRole</c> calls.
///
/// Role model: the approved roles are <see cref="RoleNames"/> (learner,
/// content-editor, administrator). Policies map to a single, exact role, and there
/// is deliberately **no implicit role inheritance** (an administrator is not
/// silently treated as a learner): capabilities are additive and granted by
/// assigning roles explicitly. This avoids hidden privilege-escalation paths and
/// invented permissions for domain features that do not exist yet.
/// </summary>
public static class AuthorizationPolicies
{
    /// <summary>Any authenticated user (no role requirement). Used as the default and fallback policy.</summary>
    public const string AuthenticatedUser = "AuthenticatedUser";

    /// <summary>Requires the <c>learner</c> role.</summary>
    public const string LearnerAccess = "LearnerAccess";

    /// <summary>Requires the <c>content-editor</c> role.</summary>
    public const string ContentEditorAccess = "ContentEditorAccess";

    /// <summary>Requires the <c>administrator</c> role.</summary>
    public const string AdministratorAccess = "AdministratorAccess";

    /// <summary>
    /// Role requirements per role-based policy. Kept here so the name → role
    /// mapping is defined in exactly one place (also used by tests).
    /// </summary>
    public static readonly IReadOnlyDictionary<string, string[]> RoleRequirements =
        new Dictionary<string, string[]>(StringComparer.Ordinal)
        {
            [LearnerAccess] = [RoleNames.Learner],
            [ContentEditorAccess] = [RoleNames.ContentEditor],
            [AdministratorAccess] = [RoleNames.Administrator],
        };

    /// <summary>
    /// Registers every policy plus the default and fallback policies. The fallback
    /// policy is what makes authorization **deny-by-default**: any endpoint that does
    /// not opt into anonymous access (<c>AllowAnonymous</c>) or an explicit policy
    /// requires an authenticated user.
    /// </summary>
    public static void Configure(AuthorizationOptions options)
    {
        var authenticatedUser = new AuthorizationPolicyBuilder()
            .RequireAuthenticatedUser()
            .Build();

        options.DefaultPolicy = authenticatedUser;
        options.FallbackPolicy = authenticatedUser;

        // Also register it as a named policy so endpoints can opt in explicitly
        // (.RequireAuthorization(AuthorizationPolicies.AuthenticatedUser)).
        options.AddPolicy(AuthenticatedUser, authenticatedUser);

        foreach (var (name, roles) in RoleRequirements)
        {
            options.AddPolicy(name, policy => policy.RequireAuthenticatedUser().RequireRole(roles));
        }
    }
}
