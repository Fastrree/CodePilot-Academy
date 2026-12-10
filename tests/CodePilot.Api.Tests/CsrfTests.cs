using System.Net;
using System.Net.Http.Json;
using System.Text.Json;

namespace CodePilot.Api.Tests;

public sealed class CsrfTests : IClassFixture<AuthDatabaseFixture>
{
    public CsrfTests(AuthDatabaseFixture fixture) => _ = fixture;

    [DatabaseFact]
    public async Task AntiforgeryToken_ReturnsTokenAndSetsCookie()
    {
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();

        var response = await client.GetAsync("/api/v1/auth/antiforgery/token");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        Assert.False(string.IsNullOrWhiteSpace(document.RootElement.GetProperty("token").GetString()));
        Assert.Contains(response.Headers.GetValues("Set-Cookie"),
            cookie => cookie.StartsWith("CodePilot.Antiforgery=", StringComparison.OrdinalIgnoreCase));
    }

    [DatabaseFact]
    public async Task Login_WithoutAntiforgeryToken_Returns400()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAsync(client, email, AuthTestClient.ValidPassword);

        // No antiforgery cookie/header at all → cross-site request forgery protection rejects it.
        var response = await client.PostAsJsonAsync("/api/v1/auth/login",
            new { email, password = AuthTestClient.ValidPassword, rememberMe = false });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [DatabaseFact]
    public async Task Logout_AuthenticatedWithoutAntiforgeryToken_Returns400()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAndConfirmAsync(client, app, email, AuthTestClient.ValidPassword);
        await AuthTestClient.LoginAsync(client, email, AuthTestClient.ValidPassword);

        // Authenticated (cookie present) but no CSRF header → rejected.
        var response = await client.PostAsync("/api/v1/auth/logout", content: null);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }
}
