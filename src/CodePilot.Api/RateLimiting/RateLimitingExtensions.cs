using System.Globalization;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace CodePilot.Api.RateLimiting;

/// <summary>
/// Per-IP fixed-window rate limiting for the abuse-prone auth endpoints. This is
/// intentionally separate from Identity lockout (per-account failed attempts).
/// The partition key uses the server-observed remote address, not client-supplied
/// headers; behind a trusted reverse proxy, configure ForwardedHeaders explicitly.
/// </summary>
internal static class RateLimitingExtensions
{
    public const string LoginPolicy = "auth-login";
    public const string RegisterPolicy = "auth-register";

    public static IServiceCollection AddApiRateLimiting(this IServiceCollection services, IConfiguration configuration)
    {
        var loginLimit = configuration.GetValue("Auth:RateLimit:Login:PermitLimit", 10);
        var loginWindow = configuration.GetValue("Auth:RateLimit:Login:WindowSeconds", 60);
        var registerLimit = configuration.GetValue("Auth:RateLimit:Register:PermitLimit", 5);
        var registerWindow = configuration.GetValue("Auth:RateLimit:Register:WindowSeconds", 60);

        services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

            options.OnRejected = async (context, cancellationToken) =>
            {
                var httpContext = context.HttpContext;
                httpContext.Response.StatusCode = StatusCodes.Status429TooManyRequests;
                if (context.Lease.TryGetMetadata(MetadataName.RetryAfter, out var retryAfter))
                {
                    httpContext.Response.Headers.RetryAfter =
                        ((int)retryAfter.TotalSeconds).ToString(CultureInfo.InvariantCulture);
                }

                // Write ProblemDetails with the shared service so the content type,
                // correlation trace id and formatting match every other error response.
                var problemDetails = httpContext.RequestServices.GetRequiredService<IProblemDetailsService>();
                await problemDetails.TryWriteAsync(new ProblemDetailsContext
                {
                    HttpContext = httpContext,
                    ProblemDetails = new ProblemDetails
                    {
                        Status = StatusCodes.Status429TooManyRequests,
                        Title = "Too many requests. Please try again later.",
                        Type = "https://datatracker.ietf.org/doc/html/rfc9457",
                    },
                });
            };

            options.AddPolicy(LoginPolicy, httpContext => RateLimitPartition.GetFixedWindowLimiter(
                PartitionKey(httpContext),
                _ => new FixedWindowRateLimiterOptions
                {
                    PermitLimit = loginLimit,
                    Window = TimeSpan.FromSeconds(loginWindow),
                    QueueLimit = 0,
                }));

            options.AddPolicy(RegisterPolicy, httpContext => RateLimitPartition.GetFixedWindowLimiter(
                PartitionKey(httpContext),
                _ => new FixedWindowRateLimiterOptions
                {
                    PermitLimit = registerLimit,
                    Window = TimeSpan.FromSeconds(registerWindow),
                    QueueLimit = 0,
                }));
        });

        return services;
    }

    private static string PartitionKey(HttpContext context) =>
        context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
}
