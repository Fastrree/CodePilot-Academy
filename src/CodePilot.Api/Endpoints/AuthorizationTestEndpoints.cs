using CodePilot.Api.Authorization;
using CodePilot.Identity;
using Microsoft.Extensions.Configuration;

namespace CodePilot.Api.Endpoints;

/// <summary>
/// Authorization probe endpoints used **only by tests** to prove policy enforcement
/// over real HTTP. They are mapped only when <c>Api:EnableTestEndpoints=true</c>
/// (default <c>false</c>), so they are never exposed by the production API, and they
/// are excluded from the OpenAPI document.
///
/// Each probe reflects the resolved <see cref="IUserContext"/>, which also proves
/// that identity comes from validated claims (not from request data).
/// </summary>
internal static class AuthorizationTestEndpoints
{
    public static IEndpointRouteBuilder MapAuthorizationTestEndpoints(
        this IEndpointRouteBuilder app,
        IConfiguration configuration)
    {
        if (!configuration.GetValue("Api:EnableTestEndpoints", false))
        {
            return app;
        }

        var group = app.MapGroup("/api/v1/__test/authz").ExcludeFromDescription();

        // Deliberately anonymous (explicit opt-in), to prove AllowAnonymous bypasses the default-deny fallback.
        group.MapGet("/anonymous", () => Results.Ok(new { allowed = true }))
            .AllowAnonymous();

        // No authorization metadata: the fallback (default-deny) policy must apply.
        group.MapGet("/default", (IUserContext user) => Describe(user));

        group.MapGet("/authenticated", (IUserContext user) => Describe(user))
            .RequireAuthorization(AuthorizationPolicies.AuthenticatedUser);

        group.MapGet("/learner", (IUserContext user) => Describe(user))
            .RequireAuthorization(AuthorizationPolicies.LearnerAccess);

        group.MapGet("/content-editor", (IUserContext user) => Describe(user))
            .RequireAuthorization(AuthorizationPolicies.ContentEditorAccess);

        group.MapGet("/administrator", (IUserContext user) => Describe(user))
            .RequireAuthorization(AuthorizationPolicies.AdministratorAccess);

        return app;
    }

    private static IResult Describe(IUserContext user) =>
        Results.Ok(new { user.IsAuthenticated, user.UserId, user.Roles });
}
