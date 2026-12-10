using System.Net;

namespace CodePilot.Api.Tests;

public sealed class RateLimitTests : IClassFixture<AuthDatabaseFixture>
{
    public RateLimitTests(AuthDatabaseFixture fixture) => _ = fixture;

    [DatabaseFact]
    public async Task Register_ExceedingConfiguredLimit_Returns429()
    {
        using var app = TestApp.Create(
            TestConnectionStrings.Database!,
            "Development",
            new Dictionary<string, string?> { ["Auth:RateLimit:Register:PermitLimit"] = "1" });
        using var client = app.CreateClient();

        var first = await AuthTestClient.RegisterAsync(client, AuthTestClient.NewEmail(), AuthTestClient.ValidPassword);
        var second = await AuthTestClient.RegisterAsync(client, AuthTestClient.NewEmail(), AuthTestClient.ValidPassword);

        Assert.Equal(HttpStatusCode.Accepted, first.StatusCode);
        Assert.Equal(HttpStatusCode.TooManyRequests, second.StatusCode);
        Assert.Equal("application/problem+json", second.Content.Headers.ContentType?.MediaType);
    }

    [DatabaseFact]
    public async Task Login_ExceedingConfiguredLimit_Returns429()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(
            TestConnectionStrings.Database!,
            "Development",
            new Dictionary<string, string?> { ["Auth:RateLimit:Login:PermitLimit"] = "1" });
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAndConfirmAsync(client, app, email, AuthTestClient.ValidPassword);

        var first = await AuthTestClient.LoginAsync(client, email, AuthTestClient.ValidPassword);
        var second = await AuthTestClient.LoginAsync(client, email, AuthTestClient.ValidPassword);

        Assert.Equal(HttpStatusCode.OK, first.StatusCode);
        Assert.Equal(HttpStatusCode.TooManyRequests, second.StatusCode);
    }

    [DatabaseFact]
    public async Task ForgotPassword_ExceedingConfiguredLimit_Returns429()
    {
        using var app = TestApp.Create(
            TestConnectionStrings.Database!,
            "Development",
            new Dictionary<string, string?> { ["Auth:RateLimit:Forgot:PermitLimit"] = "1" });
        using var client = app.CreateClient();

        var first = await AuthTestClient.ForgotPasswordAsync(client, AuthTestClient.NewEmail());
        var second = await AuthTestClient.ForgotPasswordAsync(client, AuthTestClient.NewEmail());

        Assert.Equal(HttpStatusCode.Accepted, first.StatusCode);
        Assert.Equal(HttpStatusCode.TooManyRequests, second.StatusCode);
    }
}
