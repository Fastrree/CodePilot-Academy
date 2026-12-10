using CodePilot.Api.Contracts;
using CodePilot.Api.Localization;
using CodePilot.Api.Validation;
using Microsoft.Extensions.Localization;

namespace CodePilot.Api.Endpoints;

internal static class ApiV1Endpoints
{
    /// <summary>Maps the versioned API surface (/api/v1).</summary>
    public static IEndpointRouteBuilder MapApiV1(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/v1").WithTags("v1");

        // Explicitly anonymous: non-sensitive service/version information, the same
        // class of endpoint as the health checks. Chosen deliberately, not by omission.
        group.MapGet("/info", (IStringLocalizer<SharedResource> localizer) =>
                TypedResults.Ok(new InfoResponse("CodePilot.Api", "v1", localizer["ApiReady"].Value)))
            .WithName("GetApiInfo")
            .WithSummary("Returns basic, non-sensitive API information. Localized via Accept-Language.")
            .AllowAnonymous()
            .Produces<InfoResponse>();

        // Explicitly anonymous: a non-sensitive framework demo (no data access, no
        // persistence) that exercises request validation. Kept public to preserve the
        // existing contract; it will be removed once real feature endpoints exist.
        group.MapPost("/echo", (EchoRequest request) =>
                TypedResults.Ok(new EchoResponse(string.Join(' ', Enumerable.Repeat(request.Name, request.Repeat)))))
            .WithName("Echo")
            .WithSummary("Echoes the provided name; demonstrates request validation.")
            .AddEndpointFilter<ValidationFilter>()
            .AllowAnonymous()
            .Produces<EchoResponse>()
            .ProducesValidationProblem();

        return app;
    }

    /// <summary>
    /// Maps a fault-injection endpoint used only by tests. It is disabled by default
    /// and enabled via configuration <c>Api:EnableFaultInjection=true</c>.
    /// </summary>
    public static IEndpointRouteBuilder MapFaultInjection(this IEndpointRouteBuilder app, IConfiguration configuration)
    {
        if (configuration.GetValue("Api:EnableFaultInjection", false))
        {
            app.MapGet("/api/v1/__fault", Fault)
                .AllowAnonymous()
                .ExcludeFromDescription();
        }

        return app;

        static IResult Fault() => throw new InvalidOperationException("Simulated failure for tests.");
    }
}
