using System.Net;
using System.Net.Http.Json;

namespace CodePilot.Api.Tests;

public sealed class HealthEndpointTests
{
    [Fact]
    public async Task Health_ReturnsHealthyWithModules()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable);
        using var client = app.CreateClient();

        var response = await client.GetAsync("/health");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<HealthResponse>();
        Assert.NotNull(body);
        Assert.Equal("healthy", body!.Status);
        Assert.Equal("CodePilot.Api", body.Service);
        Assert.Contains("CodePilot.AI", body.Modules);
        Assert.Contains("CodePilot.Database", body.Modules);
        Assert.Contains("CodePilot.Execution", body.Modules);
        Assert.Contains("CodePilot.Learning", body.Modules);
    }

    private sealed record HealthResponse(string Status, string Service, string[] Modules, DateTimeOffset Utc);
}
