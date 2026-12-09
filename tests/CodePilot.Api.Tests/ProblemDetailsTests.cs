using System.Net;
using System.Text.Json;

namespace CodePilot.Api.Tests;

public sealed class ProblemDetailsTests
{
    [Fact]
    public async Task UnknownRoute_ReturnsProblemDetails()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Production");
        using var client = app.CreateClient();

        var response = await client.GetAsync("/api/v1/does-not-exist");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        Assert.Equal(404, document.RootElement.GetProperty("status").GetInt32());
        Assert.True(document.RootElement.TryGetProperty("traceId", out _));
    }

    [Fact]
    public async Task UnhandledException_ReturnsSafeProblemDetails()
    {
        using var app = TestApp.Create(
            TestConnectionStrings.Unreachable,
            "Production",
            new Dictionary<string, string?> { ["Api:EnableFaultInjection"] = "true" });
        using var client = app.CreateClient();

        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/v1/__fault");
        request.Headers.Add("X-Correlation-ID", "testcorr");
        var response = await client.SendAsync(request);

        Assert.Equal(HttpStatusCode.InternalServerError, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);

        var body = await response.Content.ReadAsStringAsync();
        using var document = JsonDocument.Parse(body);
        var root = document.RootElement;
        Assert.Equal(500, root.GetProperty("status").GetInt32());
        Assert.Equal("An unexpected error occurred.", root.GetProperty("title").GetString());
        Assert.Equal("testcorr", root.GetProperty("traceId").GetString());

        // Production-safe: no exception message, type name, or stack trace leaks.
        Assert.DoesNotContain("Simulated failure", body, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("InvalidOperationException", body, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("   at ", body, StringComparison.Ordinal);
    }
}
