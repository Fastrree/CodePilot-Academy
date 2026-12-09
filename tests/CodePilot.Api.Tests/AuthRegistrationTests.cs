using System.Net;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;

namespace CodePilot.Api.Tests;

public sealed class AuthRegistrationTests : IClassFixture<AuthDatabaseFixture>
{
    public AuthRegistrationTests(AuthDatabaseFixture fixture) => _ = fixture;

    [DatabaseFact]
    public async Task Register_Valid_CreatesLearnerUser()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();

        var response = await AuthTestClient.RegisterAsync(client, email, AuthTestClient.ValidPassword, "Ada");

        Assert.Equal(HttpStatusCode.Accepted, response.StatusCode);

        await using var db = TestDatabase.CreateContext();
        var user = await db.Users.SingleOrDefaultAsync(u => u.Email == email);
        Assert.NotNull(user);
        Assert.False(user!.EmailConfirmed);
        Assert.NotEqual(AuthTestClient.ValidPassword, user.PasswordHash);

        var roles = await (from ur in db.UserRoles
                           join r in db.Roles on ur.RoleId equals r.Id
                           where ur.UserId == user.Id
                           select r.Name).ToListAsync();
        Assert.Equal(new[] { "learner" }, roles);
    }

    [DatabaseFact]
    public async Task Register_Duplicate_IsUniformAndCreatesOnce()
    {
        var email = AuthTestClient.NewEmail();
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();

        var first = await AuthTestClient.RegisterAsync(client, email, AuthTestClient.ValidPassword);
        var second = await AuthTestClient.RegisterAsync(client, email, AuthTestClient.ValidPassword);

        Assert.Equal(HttpStatusCode.Accepted, first.StatusCode);
        Assert.Equal(HttpStatusCode.Accepted, second.StatusCode);

        await using var db = TestDatabase.CreateContext();
        Assert.Equal(1, await db.Users.CountAsync(u => u.Email == email));
    }

    [DatabaseFact]
    public async Task Register_IdentityPasswordPolicyViolation_ReturnsValidationProblem()
    {
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();

        // Length >= 8 (passes DataAnnotations) but no uppercase/digit (Identity policy).
        var response = await AuthTestClient.RegisterAsync(client, AuthTestClient.NewEmail(), "passwordpassword");

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var body = await response.Content.ReadAsStringAsync();
        using var document = JsonDocument.Parse(body);
        Assert.True(document.RootElement.GetProperty("errors").TryGetProperty("Password", out _));
    }

    [DatabaseFact]
    public async Task Register_UnsupportedLanguage_ReturnsValidationProblem()
    {
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = app.CreateClient();

        var response = await AuthTestClient.RegisterAsync(
            client, AuthTestClient.NewEmail(), AuthTestClient.ValidPassword, language: "de");

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var body = await response.Content.ReadAsStringAsync();
        using var document = JsonDocument.Parse(body);
        Assert.True(document.RootElement.GetProperty("errors").TryGetProperty("PreferredLanguage", out _));
    }
}
