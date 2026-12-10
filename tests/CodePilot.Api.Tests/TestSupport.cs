using System.Net.Http.Json;
using System.Text.Json;
using CodePilot.Database;
using CodePilot.Identity;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace CodePilot.Api.Tests;

internal static class TestConnectionStrings
{
    /// <summary>A syntactically valid but unreachable connection string.</summary>
    public const string Unreachable =
        "Host=127.0.0.1;Port=1;Database=none;Username=none;Password=none;Timeout=1;Command Timeout=1";

    /// <summary>Connection string for the database integration tests (CI provides it).</summary>
    public static string? Database => Environment.GetEnvironmentVariable("CODEPILOT_TEST_POSTGRES");
}

/// <summary>
/// A <see cref="FactAttribute"/> reported as skipped (not failed) when no test
/// database is configured.
/// </summary>
public sealed class DatabaseFactAttribute : FactAttribute
{
    public DatabaseFactAttribute()
    {
        if (string.IsNullOrWhiteSpace(TestConnectionStrings.Database))
        {
            Skip = "Set CODEPILOT_TEST_POSTGRES to run database integration tests.";
        }
    }
}

internal static class TestApp
{
    public static WebApplicationFactory<Program> Create(string connectionString) =>
        Create(connectionString, environment: null);

    public static WebApplicationFactory<Program> Create(
        string connectionString,
        string? environment,
        IDictionary<string, string?>? settings = null) =>
        new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseSetting("ConnectionStrings:CodePilot", connectionString);
            if (environment is not null)
            {
                builder.UseEnvironment(environment);
            }

            foreach (var (key, value) in settings ?? new Dictionary<string, string?>())
            {
                builder.UseSetting(key, value);
            }
        });
}

internal static class TestDatabase
{
    public static CodePilotDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<CodePilotDbContext>()
            .UseNpgsql(TestConnectionStrings.Database!)
            .Options;
        return new CodePilotDbContext(options);
    }
}

/// <summary>Ensures the schema (and seeded roles) exist before authentication tests.</summary>
public sealed class AuthDatabaseFixture : IAsyncLifetime
{
    public async Task InitializeAsync()
    {
        if (string.IsNullOrWhiteSpace(TestConnectionStrings.Database))
        {
            return;
        }

        await using var db = TestDatabase.CreateContext();
        await db.Database.MigrateAsync();
    }

    public Task DisposeAsync() => Task.CompletedTask;
}

internal static class AuthTestClient
{
    public const string ValidPassword = "Str0ngPassword!";
    public const string NewPassword = "N3wStr0ngPass!";

    public static string NewEmail() => $"user-{Guid.NewGuid():N}@example.com";

    public static async Task<string> GetAntiforgeryTokenAsync(HttpClient client)
    {
        var response = await client.GetAsync("/api/v1/auth/antiforgery/token");
        response.EnsureSuccessStatusCode();
        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        return document.RootElement.GetProperty("token").GetString()!;
    }

    public static Task<HttpResponseMessage> RegisterAsync(
        HttpClient client, string email, string password, string displayName = "Test User", string? language = null) =>
        client.PostAsJsonAsync("/api/v1/auth/register", new { email, password, displayName, preferredLanguage = language });

    public static async Task<HttpResponseMessage> LoginAsync(
        HttpClient client, string email, string password, bool rememberMe = false)
    {
        var token = await GetAntiforgeryTokenAsync(client);
        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/v1/auth/login")
        {
            Content = JsonContent.Create(new { email, password, rememberMe }),
        };
        request.Headers.Add("X-CSRF-TOKEN", token);
        return await client.SendAsync(request);
    }

    public static async Task<HttpResponseMessage> LogoutAsync(HttpClient client)
    {
        var token = await GetAntiforgeryTokenAsync(client);
        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/v1/auth/logout");
        request.Headers.Add("X-CSRF-TOKEN", token);
        return await client.SendAsync(request);
    }

    public static Task<HttpResponseMessage> VerifyEmailAsync(HttpClient client, Guid userId, string token) =>
        client.PostAsJsonAsync("/api/v1/auth/verify-email", new { userId, token });

    public static Task<HttpResponseMessage> ResendVerificationAsync(HttpClient client, string email) =>
        client.PostAsJsonAsync("/api/v1/auth/resend-verification", new { email });

    public static Task<HttpResponseMessage> ForgotPasswordAsync(HttpClient client, string email) =>
        client.PostAsJsonAsync("/api/v1/auth/forgot-password", new { email });

    public static Task<HttpResponseMessage> ResetPasswordAsync(HttpClient client, string email, string token, string newPassword) =>
        client.PostAsJsonAsync("/api/v1/auth/reset-password", new { email, token, newPassword });

    /// <summary>
    /// Registers a user and marks the email confirmed (via UserManager) for test
    /// setup. The email-confirmation endpoint itself is exercised separately in
    /// EmailVerificationTests; this keeps setup independent of token lifespan.
    /// </summary>
    public static async Task RegisterAndConfirmAsync(
        HttpClient client, WebApplicationFactory<Program> app, string email, string password, string displayName = "Test User")
    {
        (await RegisterAsync(client, email, password, displayName)).EnsureSuccessStatusCode();

        using var scope = app.Services.CreateScope();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
        var user = await userManager.FindByEmailAsync(email) ?? throw new InvalidOperationException($"User {email} not found.");
        user.EmailConfirmed = true;
        await userManager.UpdateAsync(user);
    }

    /// <summary>Assigns an approved role to an existing user (test setup).</summary>
    public static async Task AssignRoleAsync(WebApplicationFactory<Program> app, string email, string role)
    {
        using var scope = app.Services.CreateScope();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
        var user = await userManager.FindByEmailAsync(email) ?? throw new InvalidOperationException($"User {email} not found.");
        var result = await userManager.AddToRoleAsync(user, role);
        if (!result.Succeeded)
        {
            throw new InvalidOperationException($"Could not assign role '{role}' to {email}.");
        }
    }

    /// <summary>Removes a role from an existing user (test setup, to build a role-less account).</summary>
    public static async Task RemoveRoleAsync(WebApplicationFactory<Program> app, string email, string role)
    {
        using var scope = app.Services.CreateScope();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
        var user = await userManager.FindByEmailAsync(email) ?? throw new InvalidOperationException($"User {email} not found.");
        await userManager.RemoveFromRoleAsync(user, role);
    }

    public static async Task<Guid> GetUserIdAsync(WebApplicationFactory<Program> app, string email)
    {
        using var scope = app.Services.CreateScope();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
        var user = await userManager.FindByEmailAsync(email) ?? throw new InvalidOperationException($"User {email} not found.");
        return user.Id;
    }

    public static async Task<string> GenerateEmailConfirmationTokenAsync(WebApplicationFactory<Program> app, string email)
    {
        using var scope = app.Services.CreateScope();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
        var user = await userManager.FindByEmailAsync(email) ?? throw new InvalidOperationException($"User {email} not found.");
        return await userManager.GenerateEmailConfirmationTokenAsync(user);
    }

    public static async Task<string> GeneratePasswordResetTokenAsync(WebApplicationFactory<Program> app, string email)
    {
        using var scope = app.Services.CreateScope();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
        var user = await userManager.FindByEmailAsync(email) ?? throw new InvalidOperationException($"User {email} not found.");
        return await userManager.GeneratePasswordResetTokenAsync(user);
    }
}
