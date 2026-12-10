using System.Net;

namespace CodePilot.Api.Tests;

public sealed class CorsTests
{
    [Fact]
    public async Task AllowedOrigin_GetsCredentialedCorsHeaders()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Development");
        using var client = app.CreateClient();

        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/v1/info");
        request.Headers.Add("Origin", "http://localhost:5173");
        var response = await client.SendAsync(request);

        Assert.Equal("http://localhost:5173", response.Headers.GetValues("Access-Control-Allow-Origin").Single());
        Assert.Equal("true", response.Headers.GetValues("Access-Control-Allow-Credentials").Single());
    }

    [Fact]
    public async Task DisallowedOrigin_GetsNoCorsHeaders()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Development");
        using var client = app.CreateClient();

        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/v1/info");
        request.Headers.Add("Origin", "https://evil.example");
        var response = await client.SendAsync(request);

        Assert.False(response.Headers.Contains("Access-Control-Allow-Origin"));
    }

    [Fact]
    public async Task Preflight_FromAllowedOrigin_EchoesExactOriginWithCredentials()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Development");
        using var client = app.CreateClient();

        using var request = new HttpRequestMessage(HttpMethod.Options, "/api/v1/auth/login");
        request.Headers.Add("Origin", "http://localhost:5173");
        request.Headers.Add("Access-Control-Request-Method", "POST");
        var response = await client.SendAsync(request);

        Assert.Equal("http://localhost:5173", response.Headers.GetValues("Access-Control-Allow-Origin").Single());
        Assert.Equal("true", response.Headers.GetValues("Access-Control-Allow-Credentials").Single());
    }
}
