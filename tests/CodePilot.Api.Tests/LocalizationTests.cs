using System.Net;
using System.Text.Json;

namespace CodePilot.Api.Tests;

public sealed class LocalizationTests
{
    [Theory]
    [InlineData("tr", "API hazır.")]
    [InlineData("en", "The API is ready.")]
    [InlineData("de", "The API is ready.")]      // unsupported → fallback to default (en)
    [InlineData("fr-CA", "The API is ready.")]   // unsupported → fallback to default (en)
    public async Task Info_Message_IsLocalizedWithFallback(string acceptLanguage, string expected)
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Production");
        using var client = app.CreateClient();

        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/v1/info");
        request.Headers.Add("Accept-Language", acceptLanguage);
        var response = await client.SendAsync(request);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        Assert.Equal(expected, document.RootElement.GetProperty("message").GetString());
    }
}
