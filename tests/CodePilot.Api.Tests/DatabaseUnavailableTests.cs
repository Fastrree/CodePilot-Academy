using System.Net;

namespace CodePilot.Api.Tests;

public sealed class DatabaseUnavailableTests
{
    [Fact]
    public async Task Healthz_IsUnhealthy_WhenDatabaseUnreachable()
    {
        // A valid but unreachable connection string: the app starts, but the
        // readiness check must report the database as unhealthy (503).
        using var app = TestApp.Create(TestConnectionStrings.Unreachable);
        using var client = app.CreateClient();

        var response = await client.GetAsync("/healthz");

        Assert.Equal(HttpStatusCode.ServiceUnavailable, response.StatusCode);
    }
}
