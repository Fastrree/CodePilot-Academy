using System.Net;
using System.Net.Http.Json;
using System.Text.Json;

namespace CodePilot.Api.Tests;

public sealed class ValidationTests
{
    [Fact]
    public async Task Echo_WithValidRequest_ReturnsOk()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Production");
        using var client = app.CreateClient();

        var response = await client.PostAsJsonAsync("/api/v1/echo", new { name = "hi", repeat = 2 });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        Assert.Equal("hi hi", document.RootElement.GetProperty("message").GetString());
    }

    [Fact]
    public async Task Echo_WithInvalidRequest_ReturnsValidationProblem()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Production");
        using var client = app.CreateClient();

        var response = await client.PostAsJsonAsync("/api/v1/echo", new { name = "", repeat = 0 });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var errors = document.RootElement.GetProperty("errors");
        Assert.True(errors.TryGetProperty("Name", out _));
    }
}
