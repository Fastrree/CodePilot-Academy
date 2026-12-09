using System.Net;

namespace CodePilot.Api.Tests;

public sealed class CookieTests : IClassFixture<AuthDatabaseFixture>
{
    public CookieTests(AuthDatabaseFixture fixture) => _ = fixture;

    [DatabaseFact]
    public async Task AuthCookie_Development_IsHttpOnlyLaxAndNotSecure()
    {
        var cookie = await LoginAndGetAuthCookieAsync("Development");
        Assert.Contains("httponly", cookie, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("samesite=lax", cookie, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("path=/", cookie, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("secure", cookie, StringComparison.OrdinalIgnoreCase);
    }

    [DatabaseFact]
    public async Task AuthCookie_Production_IsHttpOnlyLaxAndSecure()
    {
        var cookie = await LoginAndGetAuthCookieAsync("Production");
        Assert.Contains("httponly", cookie, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("samesite=lax", cookie, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("secure", cookie, StringComparison.OrdinalIgnoreCase);
    }

    private static async Task<string> LoginAndGetAuthCookieAsync(string environment)
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(TestConnectionStrings.Database!, environment);
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAndConfirmAsync(client, app, email, AuthTestClient.ValidPassword);

        var response = await AuthTestClient.LoginAsync(client, email, AuthTestClient.ValidPassword);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        return response.Headers.GetValues("Set-Cookie")
            .Single(cookie => cookie.StartsWith("CodePilot.Auth=", StringComparison.OrdinalIgnoreCase));
    }
}
