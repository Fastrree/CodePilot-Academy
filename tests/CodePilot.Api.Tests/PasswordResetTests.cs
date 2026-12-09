using System.Net;
using System.Text.Json;

namespace CodePilot.Api.Tests;

public sealed class PasswordResetTests : IClassFixture<AuthDatabaseFixture>
{
    public PasswordResetTests(AuthDatabaseFixture fixture) => _ = fixture;

    [DatabaseFact]
    public async Task Forgot_ExistingAndUnknown_ReturnSameGenericResponse()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAndConfirmAsync(client, app, email, AuthTestClient.ValidPassword);

        var existing = await AuthTestClient.ForgotPasswordAsync(client, email);
        var unknown = await AuthTestClient.ForgotPasswordAsync(client, AuthTestClient.NewEmail());

        Assert.Equal(HttpStatusCode.Accepted, existing.StatusCode);
        Assert.Equal(HttpStatusCode.Accepted, unknown.StatusCode);
        Assert.Equal(await existing.Content.ReadAsStringAsync(), await unknown.Content.ReadAsStringAsync());
    }

    [DatabaseFact]
    public async Task ValidToken_ResetsPassword()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAndConfirmAsync(client, app, email, AuthTestClient.ValidPassword);
        var token = await AuthTestClient.GeneratePasswordResetTokenAsync(app, email);

        var reset = await AuthTestClient.ResetPasswordAsync(client, email, token, AuthTestClient.NewPassword);
        Assert.Equal(HttpStatusCode.OK, reset.StatusCode);

        Assert.Equal(HttpStatusCode.Unauthorized,
            (await AuthTestClient.LoginAsync(client, email, AuthTestClient.ValidPassword)).StatusCode);
        Assert.Equal(HttpStatusCode.OK,
            (await AuthTestClient.LoginAsync(client, email, AuthTestClient.NewPassword)).StatusCode);
    }

    [DatabaseFact]
    public async Task InvalidToken_DoesNotChangePassword()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAndConfirmAsync(client, app, email, AuthTestClient.ValidPassword);

        var reset = await AuthTestClient.ResetPasswordAsync(client, email, "invalid-token", AuthTestClient.NewPassword);
        Assert.Equal(HttpStatusCode.BadRequest, reset.StatusCode);

        Assert.Equal(HttpStatusCode.OK,
            (await AuthTestClient.LoginAsync(client, email, AuthTestClient.ValidPassword)).StatusCode);
    }

    [DatabaseFact]
    public async Task ExpiredToken_DoesNotChangePassword()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(
            TestConnectionStrings.Database!,
            "Development",
            new Dictionary<string, string?> { ["Auth:Token:LifespanSeconds"] = "0" });
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAndConfirmAsync(client, app, email, AuthTestClient.ValidPassword);
        var token = await AuthTestClient.GeneratePasswordResetTokenAsync(app, email);

        var reset = await AuthTestClient.ResetPasswordAsync(client, email, token, AuthTestClient.NewPassword);

        Assert.Equal(HttpStatusCode.BadRequest, reset.StatusCode);
    }

    [DatabaseFact]
    public async Task WeakPassword_ReturnsValidationProblem()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAndConfirmAsync(client, app, email, AuthTestClient.ValidPassword);
        var token = await AuthTestClient.GeneratePasswordResetTokenAsync(app, email);

        var reset = await AuthTestClient.ResetPasswordAsync(client, email, token, "weakweakweak");

        Assert.Equal(HttpStatusCode.BadRequest, reset.StatusCode);
        using var document = JsonDocument.Parse(await reset.Content.ReadAsStringAsync());
        Assert.True(document.RootElement.GetProperty("errors").TryGetProperty("Password", out _));
    }

    [DatabaseFact]
    public async Task Reset_IsRateLimited()
    {
        using var app = TestApp.Create(
            TestConnectionStrings.Database!,
            "Development",
            new Dictionary<string, string?> { ["Auth:RateLimit:Reset:PermitLimit"] = "1" });
        using var client = app.CreateClient();
        var email = AuthTestClient.NewEmail();
        await AuthTestClient.RegisterAndConfirmAsync(client, app, email, AuthTestClient.ValidPassword);

        var first = await AuthTestClient.ResetPasswordAsync(client, email, "x", AuthTestClient.NewPassword);
        var second = await AuthTestClient.ResetPasswordAsync(client, email, "x", AuthTestClient.NewPassword);

        Assert.Equal(HttpStatusCode.BadRequest, first.StatusCode);
        Assert.Equal(HttpStatusCode.TooManyRequests, second.StatusCode);
    }

    [DatabaseFact]
    public async Task PasswordReset_RevokesExistingSessions()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAndConfirmAsync(client, app, email, AuthTestClient.ValidPassword);
        Assert.Equal(HttpStatusCode.OK,
            (await AuthTestClient.LoginAsync(client, email, AuthTestClient.ValidPassword)).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/api/v1/auth/me")).StatusCode);

        var token = await AuthTestClient.GeneratePasswordResetTokenAsync(app, email);
        await AuthTestClient.ResetPasswordAsync(client, email, token, AuthTestClient.NewPassword);

        // The cookie obtained before the reset must no longer authenticate the session.
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/v1/auth/me")).StatusCode);
    }
}
