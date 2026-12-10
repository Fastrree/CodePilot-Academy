using System.Security.Claims;
using CodePilot.Api.Authorization;
using CodePilot.Identity;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;

namespace CodePilot.Api.Tests;

/// <summary>
/// Verifies the central policy definitions and their role relationships directly
/// through the authorization service (including role-less and unknown-role claims),
/// which is hard to exercise over HTTP without forging authentication.
/// </summary>
public sealed class AuthorizationPolicyTests
{
    [Fact]
    public async Task AuthenticatedUserPolicy_RequiresAuthenticationButNotARole()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Development");
        var authorization = Service(app);

        Assert.True((await Authorize(authorization, User(), AuthorizationPolicies.AuthenticatedUser)).Succeeded);
        Assert.True((await Authorize(authorization, User(RoleNames.Learner), AuthorizationPolicies.AuthenticatedUser)).Succeeded);
        Assert.False((await Authorize(authorization, Anonymous(), AuthorizationPolicies.AuthenticatedUser)).Succeeded);
    }

    [Theory]
    [InlineData(RoleNames.Learner, AuthorizationPolicies.LearnerAccess, true)]
    [InlineData(RoleNames.Learner, AuthorizationPolicies.AdministratorAccess, false)]
    [InlineData(RoleNames.ContentEditor, AuthorizationPolicies.ContentEditorAccess, true)]
    [InlineData(RoleNames.ContentEditor, AuthorizationPolicies.AdministratorAccess, false)]
    [InlineData(RoleNames.Administrator, AuthorizationPolicies.AdministratorAccess, true)]
    [InlineData(RoleNames.Administrator, AuthorizationPolicies.LearnerAccess, false)] // no implicit inheritance
    public async Task RolePolicy_RequiresItsExactRole(string role, string policy, bool expected)
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Development");
        var result = await Authorize(Service(app), User(role), policy);

        Assert.Equal(expected, result.Succeeded);
    }

    [Fact]
    public async Task AnonymousAndUnknownRoleClaims_DoNotGrantAccess()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Development");
        var authorization = Service(app);

        Assert.False((await Authorize(authorization, Anonymous(), AuthorizationPolicies.AdministratorAccess)).Succeeded);
        Assert.False((await Authorize(authorization, User("superuser"), AuthorizationPolicies.AdministratorAccess)).Succeeded);
    }

    [Fact]
    public async Task EveryDeclaredPolicy_IsRegistered_AndFallbackIsSet()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Development");
        var provider = app.Services.GetRequiredService<IAuthorizationPolicyProvider>();

        foreach (var name in AuthorizationPolicies.RoleRequirements.Keys.Append(AuthorizationPolicies.AuthenticatedUser))
        {
            var policy = await provider.GetPolicyAsync(name);
            Assert.NotNull(policy);
            Assert.NotEmpty(policy!.Requirements);
        }

        Assert.NotNull(await provider.GetFallbackPolicyAsync());
        Assert.NotNull(await provider.GetDefaultPolicyAsync());
    }

    private static IAuthorizationService Service(WebApplicationFactory<Program> app) =>
        app.Services.GetRequiredService<IAuthorizationService>();

    private static Task<AuthorizationResult> Authorize(IAuthorizationService service, ClaimsPrincipal user, string policy) =>
        service.AuthorizeAsync(user, resource: null, policy);

    private static ClaimsPrincipal Anonymous() => new(new ClaimsIdentity());

    private static ClaimsPrincipal User(params string[] roles)
    {
        var identity = new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier, Guid.NewGuid().ToString())], "TestAuth");
        foreach (var role in roles)
        {
            identity.AddClaim(new Claim(ClaimTypes.Role, role));
        }

        return new ClaimsPrincipal(identity);
    }
}
