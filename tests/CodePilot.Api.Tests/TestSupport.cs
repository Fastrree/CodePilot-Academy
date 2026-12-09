using System.Net.Http.Json;
using System.Text.Json;
using CodePilot.Database;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;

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
}
