using System.Net;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;

namespace CodePilot.Api.Tests;

public sealed class AuthLoginTests : IClassFixture<AuthDatabaseFixture>
{
    public AuthLoginTests(AuthDatabaseFixture fixture) => _ = fixture;

    [DatabaseFact]
    public async Task Login_Valid_ReturnsProfileAndSetsAuthCookie()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAndConfirmAsync(client, app, email, AuthTestClient.ValidPassword, "Ada");

        var response = await AuthTestClient.LoginAsync(client, email, AuthTestClient.ValidPassword);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        Assert.Equal(email, document.RootElement.GetProperty("email").GetString());
        Assert.Equal("Ada", document.RootElement.GetProperty("displayName").GetString());
        Assert.Contains("learner", document.RootElement.GetProperty("roles").EnumerateArray().Select(r => r.GetString()));

        Assert.Contains(response.Headers.GetValues("Set-Cookie"),
            cookie => cookie.StartsWith("CodePilot.Auth=", StringComparison.OrdinalIgnoreCase));
    }

    [DatabaseFact]
    public async Task Login_InvalidPassword_And_UnknownAccount_ReturnSameGenericFailure()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAndConfirmAsync(client, app, email, AuthTestClient.ValidPassword);

        var wrongPassword = await AuthTestClient.LoginAsync(client, email, "Wrong-Password-123");
        var unknownAccount = await AuthTestClient.LoginAsync(client, AuthTestClient.NewEmail(), AuthTestClient.ValidPassword);

        Assert.Equal(HttpStatusCode.Unauthorized, wrongPassword.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, unknownAccount.StatusCode);

        Assert.Contains("Invalid email or password.", await wrongPassword.Content.ReadAsStringAsync());
        Assert.Contains("Invalid email or password.", await unknownAccount.Content.ReadAsStringAsync());
    }

    [DatabaseFact]
    public async Task Login_Lockout_BlocksEvenCorrectPassword()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAndConfirmAsync(client, app, email, AuthTestClient.ValidPassword);

        for (var i = 0; i < 5; i++)
        {
            Assert.Equal(HttpStatusCode.Unauthorized,
                (await AuthTestClient.LoginAsync(client, email, "Wrong-Password-123")).StatusCode);
        }

        Assert.Equal(HttpStatusCode.Unauthorized,
            (await AuthTestClient.LoginAsync(client, email, AuthTestClient.ValidPassword)).StatusCode);
    }

    [DatabaseFact]
    public async Task Login_UpdatesLastLoginAtUtc()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();
        await AuthTestClient.RegisterAndConfirmAsync(client, app, email, AuthTestClient.ValidPassword);

        await using (var before = TestDatabase.CreateContext())
        {
            Assert.Null((await before.Users.SingleAsync(u => u.Email == email)).LastLoginAtUtc);
        }

        Assert.Equal(HttpStatusCode.OK,
            (await AuthTestClient.LoginAsync(client, email, AuthTestClient.ValidPassword)).StatusCode);

        await using var after = TestDatabase.CreateContext();
        Assert.NotNull((await after.Users.SingleAsync(u => u.Email == email)).LastLoginAtUtc);
    }
}
