using System.Net;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;

namespace CodePilot.Api.Tests;

public sealed class EmailVerificationTests : IClassFixture<AuthDatabaseFixture>
{
    public EmailVerificationTests(AuthDatabaseFixture fixture) => _ = fixture;

    [DatabaseFact]
    public async Task Register_LeavesAccountUnverified()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAsync(client, email, AuthTestClient.ValidPassword);

        await using var db = TestDatabase.CreateContext();
        Assert.False((await db.Users.SingleAsync(u => u.Email == email)).EmailConfirmed);
    }

    [DatabaseFact]
    public async Task ValidToken_ConfirmsEmail_AndLoginSucceeds()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAsync(client, email, AuthTestClient.ValidPassword);
        var userId = await AuthTestClient.GetUserIdAsync(app, email);
        var token = await AuthTestClient.GenerateEmailConfirmationTokenAsync(app, email);

        var verify = await AuthTestClient.VerifyEmailAsync(client, userId, token);
        Assert.Equal(HttpStatusCode.OK, verify.StatusCode);

        var login = await AuthTestClient.LoginAsync(client, email, AuthTestClient.ValidPassword);
        Assert.Equal(HttpStatusCode.OK, login.StatusCode);
    }

    [DatabaseFact]
    public async Task InvalidToken_IsRejected_AndAccountStaysUnverified()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAsync(client, email, AuthTestClient.ValidPassword);
        var userId = await AuthTestClient.GetUserIdAsync(app, email);

        var verify = await AuthTestClient.VerifyEmailAsync(client, userId, "not-a-valid-token");

        Assert.Equal(HttpStatusCode.BadRequest, verify.StatusCode);
        await using var db = TestDatabase.CreateContext();
        Assert.False((await db.Users.SingleAsync(u => u.Email == email)).EmailConfirmed);
    }

    [DatabaseFact]
    public async Task ExpiredToken_IsRejected()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(
            TestConnectionStrings.Database!,
            "Development",
            new Dictionary<string, string?> { ["Auth:Token:LifespanSeconds"] = "0" });
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAsync(client, email, AuthTestClient.ValidPassword);
        var userId = await AuthTestClient.GetUserIdAsync(app, email);
        var token = await AuthTestClient.GenerateEmailConfirmationTokenAsync(app, email);

        var verify = await AuthTestClient.VerifyEmailAsync(client, userId, token);

        Assert.Equal(HttpStatusCode.BadRequest, verify.StatusCode);
    }

    [DatabaseFact]
    public async Task UnverifiedUser_CannotLogin()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAsync(client, email, AuthTestClient.ValidPassword);

        var login = await AuthTestClient.LoginAsync(client, email, AuthTestClient.ValidPassword);

        Assert.Equal(HttpStatusCode.Unauthorized, login.StatusCode);
    }

    [DatabaseFact]
    public async Task Resend_IsRateLimited()
    {
        using var app = TestApp.Create(
            TestConnectionStrings.Database!,
            "Development",
            new Dictionary<string, string?> { ["Auth:RateLimit:Resend:PermitLimit"] = "1" });
        using var client = app.CreateClient();
        var email = AuthTestClient.NewEmail();
        await AuthTestClient.RegisterAsync(client, email, AuthTestClient.ValidPassword);

        var first = await AuthTestClient.ResendVerificationAsync(client, email);
        var second = await AuthTestClient.ResendVerificationAsync(client, email);

        Assert.Equal(HttpStatusCode.Accepted, first.StatusCode);
        Assert.Equal(HttpStatusCode.TooManyRequests, second.StatusCode);
    }

    [DatabaseFact]
    public async Task RepeatedConfirmation_KeepsAccountVerified()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAsync(client, email, AuthTestClient.ValidPassword);
        var userId = await AuthTestClient.GetUserIdAsync(app, email);
        var token = await AuthTestClient.GenerateEmailConfirmationTokenAsync(app, email);

        await AuthTestClient.VerifyEmailAsync(client, userId, token);
        await AuthTestClient.VerifyEmailAsync(client, userId, token);

        await using var db = TestDatabase.CreateContext();
        Assert.True((await db.Users.SingleAsync(u => u.Email == email)).EmailConfirmed);
    }

    [DatabaseFact]
    public async Task Confirm_Response_ContainsNoToken()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAsync(client, email, AuthTestClient.ValidPassword);
        var userId = await AuthTestClient.GetUserIdAsync(app, email);
        var token = await AuthTestClient.GenerateEmailConfirmationTokenAsync(app, email);

        var verify = await AuthTestClient.VerifyEmailAsync(client, userId, token);
        var body = await verify.Content.ReadAsStringAsync();

        Assert.DoesNotContain(token, body, StringComparison.Ordinal);
        Assert.DoesNotContain("token", body, StringComparison.OrdinalIgnoreCase);
    }
}
