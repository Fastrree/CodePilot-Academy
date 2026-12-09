using System.Net;
using System.Text.Json;

namespace CodePilot.Api.Tests;

public sealed class AuthSessionTests : IClassFixture<AuthDatabaseFixture>
{
    public AuthSessionTests(AuthDatabaseFixture fixture) => _ = fixture;

    [Fact]
    public async Task Me_Unauthenticated_Returns401()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Development");
        using var client = app.CreateClient();

        var response = await client.GetAsync("/api/v1/auth/me");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [DatabaseFact]
    public async Task Me_Authenticated_ReturnsOnlySafeProfileFields()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAsync(client, email, AuthTestClient.ValidPassword, "Ada");
        await AuthTestClient.LoginAsync(client, email, AuthTestClient.ValidPassword);

        var response = await client.GetAsync("/api/v1/auth/me");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadAsStringAsync();
        using var document = JsonDocument.Parse(body);
        var root = document.RootElement;
        Assert.Equal(email, root.GetProperty("email").GetString());
        Assert.Equal("Ada", root.GetProperty("displayName").GetString());
        Assert.True(root.TryGetProperty("userId", out _));
        Assert.True(root.TryGetProperty("roles", out _));

        // Never leak sensitive Identity fields.
        Assert.DoesNotContain("passwordHash", body, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("securityStamp", body, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("concurrencyStamp", body, StringComparison.OrdinalIgnoreCase);
    }

    [DatabaseFact]
    public async Task Logout_ClearsSession()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAsync(client, email, AuthTestClient.ValidPassword);
        await AuthTestClient.LoginAsync(client, email, AuthTestClient.ValidPassword);

        var logout = await AuthTestClient.LogoutAsync(client);
        Assert.Equal(HttpStatusCode.NoContent, logout.StatusCode);

        var me = await client.GetAsync("/api/v1/auth/me");
        Assert.Equal(HttpStatusCode.Unauthorized, me.StatusCode);
    }

    [Fact]
    public async Task Logout_Unauthenticated_Returns401()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Development");
        using var client = app.CreateClient();

        var response = await client.PostAsync("/api/v1/auth/logout", content: null);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }
}
