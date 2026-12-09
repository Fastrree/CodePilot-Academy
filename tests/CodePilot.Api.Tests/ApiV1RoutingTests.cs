using System.Net;
using System.Text.Json;

namespace CodePilot.Api.Tests;

public sealed class ApiV1RoutingTests
{
    [Fact]
    public async Task ApiV1Info_ReturnsServiceAndVersion()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Production");
        using var client = app.CreateClient();

        var response = await client.GetAsync("/api/v1/info");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var root = document.RootElement;
        Assert.Equal("CodePilot.Api", root.GetProperty("service").GetString());
        Assert.Equal("v1", root.GetProperty("apiVersion").GetString());
    }

    [Fact]
    public async Task UnversionedApiPath_IsNotMapped()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Production");
        using var client = app.CreateClient();

        var response = await client.GetAsync("/api/info");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
