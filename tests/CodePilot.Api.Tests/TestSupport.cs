using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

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
    /// <summary>Builds the API host with an explicit connection string override.</summary>
    public static WebApplicationFactory<Program> Create(string connectionString) =>
        Create(connectionString, environment: null);

    /// <summary>Builds the API host with an explicit connection string, environment and settings.</summary>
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
