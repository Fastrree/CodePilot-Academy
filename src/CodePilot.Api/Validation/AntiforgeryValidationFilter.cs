using CodePilot.Api.Middleware;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;

namespace CodePilot.Api.Validation;

/// <summary>
/// Validates the antiforgery token (cookie + <c>X-CSRF-TOKEN</c> header) for
/// state-changing cookie endpoints (login and logout). Applied to login as well as
/// logout, so unauthenticated state-changing requests are also protected (login CSRF).
/// </summary>
internal sealed class AntiforgeryValidationFilter : IEndpointFilter
{
    public async ValueTask<object?> InvokeAsync(EndpointFilterInvocationContext context, EndpointFilterDelegate next)
    {
        var antiforgery = context.HttpContext.RequestServices.GetRequiredService<IAntiforgery>();

        try
        {
            await antiforgery.ValidateRequestAsync(context.HttpContext);
        }
        catch (AntiforgeryValidationException)
        {
            var problem = new ProblemDetails
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "Invalid or missing anti-forgery token.",
                Type = "https://datatracker.ietf.org/doc/html/rfc9457",
            };
            problem.Extensions["traceId"] = CorrelationIdMiddleware.Get(context.HttpContext);
            return TypedResults.Problem(problem);
        }

        return await next(context);
    }
}
