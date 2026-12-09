using System.Net;

namespace CodePilot.Api.Tests;

public sealed class CorrelationIdTests
{
    [Fact]
    public async Task ProvidedCorrelationId_IsEchoed()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Production");
        using var client = app.CreateClient();

        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/v1/info");
        request.Headers.Add("X-Correlation-ID", "abc-123");
        var response = await client.SendAsync(request);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("abc-123", response.Headers.GetValues("X-Correlation-ID").Single());
    }

    [Fact]
    public async Task MissingCorrelationId_IsGenerated()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Production");
        using var client = app.CreateClient();

        var response = await client.GetAsync("/api/v1/info");

        var value = response.Headers.GetValues("X-Correlation-ID").Single();
        Assert.Equal(32, value.Length);
        Assert.True(value.All(char.IsAsciiHexDigit));
    }

    [Fact]
    public async Task UnsafeCorrelationId_IsReplaced()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Production");
        using var client = app.CreateClient();

        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/v1/info");
        request.Headers.TryAddWithoutValidation("X-Correlation-ID", "bad value!!");
        var response = await client.SendAsync(request);

        var value = response.Headers.GetValues("X-Correlation-ID").Single();
        Assert.NotEqual("bad value!!", value);
        Assert.Equal(32, value.Length);
    }
}
