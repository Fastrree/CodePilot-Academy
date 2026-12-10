using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using CodePilot.Api.Authorization;
using CodePilot.Identity;
using Microsoft.AspNetCore.Mvc.Testing;

namespace CodePilot.Api.Tests;

/// <summary>
/// End-to-end authorization tests over real HTTP: the deny-by-default fallback
/// policy, the central role policies, the explicit anonymous inventory, and that
/// identity cannot be spoofed through request data.
/// </summary>
public sealed class AuthorizationTests : IClassFixture<AuthDatabaseFixture>
{
    private const string TestEndpoints = "Api:EnableTestEndpoints";

    private static Dictionary<string, string?> WithTestEndpoints => new() { [TestEndpoints] = "true" };

    public AuthorizationTests(AuthDatabaseFixture fixture) => _ = fixture;

    // ---- Default-deny (no database needed) --------------------------------------

    [Fact]
    public async Task Anonymous_ProtectedEndpoint_Returns401()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Development", WithTestEndpoints);
        using var client = app.CreateClient();

        var response = await client.GetAsync("/api/v1/__test/authz/authenticated");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Anonymous_EndpointWithoutMetadata_IsDeniedByFallbackPolicy()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Development", WithTestEndpoints);
        using var client = app.CreateClient();

        var response = await client.GetAsync("/api/v1/__test/authz/default");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task ExplicitAllowAnonymous_IsReachable()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Development", WithTestEndpoints);
        using var client = app.CreateClient();

        var response = await client.GetAsync("/api/v1/__test/authz/anonymous");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task HealthEndpoints_RemainAnonymous_WithUnchangedContract()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Development");
        using var client = app.CreateClient();

        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/health")).StatusCode);
        Assert.Equal(HttpStatusCode.ServiceUnavailable, (await client.GetAsync("/healthz")).StatusCode);
    }

    [Fact]
    public async Task InfoEndpoint_RemainsAnonymous()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Production");
        using var client = app.CreateClient();

        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/api/v1/info")).StatusCode);
    }

    [Fact]
    public async Task UnmatchedRoute_StillReturns404_NotDefaultDeny401()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Production");
        using var client = app.CreateClient();

        var response = await client.GetAsync("/api/v1/does-not-exist");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
    }

    [Fact]
    public async Task OpenApi_IsAnonymousInDevelopment()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Development");
        using var client = app.CreateClient();

        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/openapi/v1.json")).StatusCode);
    }

    [Fact]
    public async Task OpenApi_RequiresAuthenticationOutsideDevelopment()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Production");
        using var client = app.CreateClient();

        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/openapi/v1.json")).StatusCode);
    }

    // ---- Role policies (real PostgreSQL) ----------------------------------------

    [DatabaseFact]
    public async Task Learner_CanAccessAuthenticatedAndLearnerPolicies()
    {
        using var app = CreateApp();
        using var client = await LoginAsync(app, RoleNames.Learner);

        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/api/v1/__test/authz/authenticated")).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/api/v1/__test/authz/learner")).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/api/v1/__test/authz/default")).StatusCode);
    }

    [DatabaseFact]
    public async Task Learner_CannotAccessAdministratorPolicy()
    {
        using var app = CreateApp();
        using var client = await LoginAsync(app, RoleNames.Learner);

        Assert.Equal(HttpStatusCode.Forbidden, (await client.GetAsync("/api/v1/__test/authz/administrator")).StatusCode);
    }

    [DatabaseFact]
    public async Task ContentEditor_CanAccessEditorPolicy_ButNotAdministratorPolicy()
    {
        using var app = CreateApp();
        using var client = await LoginAsync(app, RoleNames.ContentEditor);

        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/api/v1/__test/authz/content-editor")).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await client.GetAsync("/api/v1/__test/authz/administrator")).StatusCode);
    }

    [DatabaseFact]
    public async Task Administrator_CanAccessAdministratorPolicy()
    {
        using var app = CreateApp();
        using var client = await LoginAsync(app, RoleNames.Administrator);

        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/api/v1/__test/authz/administrator")).StatusCode);
    }

    [DatabaseFact]
    public async Task Administrator_IsNotAnImplicitLearner_NoHiddenInheritance()
    {
        // Documented decision: roles are additive, with no implicit inheritance.
        using var app = CreateApp();
        using var client = await LoginAsync(app, RoleNames.Administrator);

        Assert.Equal(HttpStatusCode.Forbidden, (await client.GetAsync("/api/v1/__test/authz/learner")).StatusCode);
    }

    [DatabaseFact]
    public async Task UserWithoutRoles_IsAuthenticatedButDeniedRolePolicies()
    {
        using var app = CreateApp();
        var email = AuthTestClient.NewEmail();
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAndConfirmAsync(client, app, email, AuthTestClient.ValidPassword);
        await AuthTestClient.RemoveRoleAsync(app, email, RoleNames.Learner);
        await AuthTestClient.LoginAsync(client, email, AuthTestClient.ValidPassword);

        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/api/v1/__test/authz/authenticated")).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await client.GetAsync("/api/v1/__test/authz/learner")).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await client.GetAsync("/api/v1/__test/authz/administrator")).StatusCode);
    }

    [DatabaseFact]
    public async Task UserId_CannotBeSpoofedThroughQueryOrHeader()
    {
        using var app = CreateApp();
        var email = AuthTestClient.NewEmail();
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAndConfirmAsync(client, app, email, AuthTestClient.ValidPassword);
        await AuthTestClient.LoginAsync(client, email, AuthTestClient.ValidPassword);

        var realUserId = await AuthTestClient.GetUserIdAsync(app, email);
        var otherUserId = Guid.NewGuid();

        using var request = new HttpRequestMessage(
            HttpMethod.Get,
            $"/api/v1/__test/authz/authenticated?userId={otherUserId}");
        request.Headers.Add("X-User-Id", otherUserId.ToString());
        using var response = await client.SendAsync(request);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var root = document.RootElement;
        Assert.True(root.GetProperty("isAuthenticated").GetBoolean());
        Assert.Equal(realUserId, root.GetProperty("userId").GetGuid());
        Assert.NotEqual(otherUserId, root.GetProperty("userId").GetGuid());
    }

    // ---- Anonymous endpoints stay reachable; /me does not leak ------------------

    [DatabaseFact]
    public async Task AnonymousAuthEndpoints_RemainReachable()
    {
        using var app = CreateApp();
        using var client = app.CreateClient();

        var email = AuthTestClient.NewEmail();
        Assert.Equal(HttpStatusCode.Accepted, (await AuthTestClient.RegisterAsync(client, email, AuthTestClient.ValidPassword)).StatusCode);
        Assert.Equal(HttpStatusCode.Accepted, (await AuthTestClient.ForgotPasswordAsync(client, email)).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/api/v1/auth/antiforgery/token")).StatusCode);
    }

    [Fact]
    public async Task Me_Anonymous_Returns401_WithoutLeakingProfile()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Development");
        using var client = app.CreateClient();

        var response = await client.GetAsync("/api/v1/auth/me");
        var body = await response.Content.ReadAsStringAsync();

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        Assert.DoesNotContain("@", body, StringComparison.Ordinal);
        Assert.DoesNotContain("roles", body, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("displayName", body, StringComparison.OrdinalIgnoreCase);
    }

    private static WebApplicationFactory<Program> CreateApp() =>
        TestApp.Create(TestConnectionStrings.Database!, "Development", WithTestEndpoints);

    private static async Task<HttpClient> LoginAsync(WebApplicationFactory<Program> app, string role)
    {
        var email = await CreateUserWithRolesAsync(app, role);
        var client = app.CreateClient();

        var login = await AuthTestClient.LoginAsync(client, email, AuthTestClient.ValidPassword);
        Assert.Equal(HttpStatusCode.OK, login.StatusCode);
        return client;
    }

    /// <summary>
    /// Creates a confirmed account holding exactly the given roles. Registration
    /// auto-assigns <c>learner</c>, so that implicit role is removed first to keep
    /// role-policy fixtures exact.
    /// </summary>
    private static async Task<string> CreateUserWithRolesAsync(WebApplicationFactory<Program> app, params string[] roles)
    {
        var email = AuthTestClient.NewEmail();
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAndConfirmAsync(client, app, email, AuthTestClient.ValidPassword);

        await AuthTestClient.RemoveRoleAsync(app, email, RoleNames.Learner);
        foreach (var role in roles)
        {
            await AuthTestClient.AssignRoleAsync(app, email, role);
        }

        return email;
    }
}
