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
/// database is configured. This keeps the always-on suite green locally, while the
/// integration tests run in CI where <c>CODEPILOT_TEST_POSTGRES</c> is set.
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
        new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
            builder.UseSetting("ConnectionStrings:CodePilot", connectionString));
}
