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
    public const string VerifyPolicy = "auth-verify";
    public const string ResendPolicy = "auth-resend";
    public const string ForgotPolicy = "auth-forgot";
    public const string ResetPolicy = "auth-reset";

    public static IServiceCollection AddApiRateLimiting(this IServiceCollection services, IConfiguration configuration)
    {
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

                // Use the shared ProblemDetails service so the content type, correlation
                // trace id and formatting match every other error response.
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

            AddIpPolicy(options, LoginPolicy, configuration, "Login", 10);
            AddIpPolicy(options, RegisterPolicy, configuration, "Register", 5);
            AddIpPolicy(options, VerifyPolicy, configuration, "Verify", 10);
            AddIpPolicy(options, ResendPolicy, configuration, "Resend", 3);
            AddIpPolicy(options, ForgotPolicy, configuration, "Forgot", 3);
            AddIpPolicy(options, ResetPolicy, configuration, "Reset", 5);
        });

        return services;
    }

    private static void AddIpPolicy(
        RateLimiterOptions options,
        string policyName,
        IConfiguration configuration,
        string section,
        int defaultPermit)
    {
        var permit = configuration.GetValue($"Auth:RateLimit:{section}:PermitLimit", defaultPermit);
        var windowSeconds = configuration.GetValue($"Auth:RateLimit:{section}:WindowSeconds", 60);

        options.AddPolicy(policyName, httpContext => RateLimitPartition.GetFixedWindowLimiter(
            PartitionKey(httpContext),
            _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = permit,
                Window = TimeSpan.FromSeconds(windowSeconds),
                QueueLimit = 0,
            }));
    }

    private static string PartitionKey(HttpContext context) =>
        context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
}
