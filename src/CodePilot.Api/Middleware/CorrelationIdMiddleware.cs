using System.Globalization;

namespace CodePilot.Api.Middleware;

/// <summary>
/// Establishes a per-request correlation id. Accepts a safe client-provided
/// <c>X-Correlation-ID</c> header (ASCII letters, digits, <c>-</c>, <c>_</c>, <c>.</c>,
/// up to 128 chars); otherwise generates one. The id is echoed in the response,
/// stored on the request, used as the trace id in ProblemDetails, and added to the
/// logging scope. It never contains request data, so it is safe to log.
/// </summary>
internal sealed class CorrelationIdMiddleware(RequestDelegate next)
{
    public const string HeaderName = "X-Correlation-ID";
    internal const string ItemKey = "CorrelationId";
    private const int MaxLength = 128;

    public async Task InvokeAsync(HttpContext context)
    {
        var correlationId = ResolveCorrelationId(context);
        context.Items[ItemKey] = correlationId;
        context.TraceIdentifier = correlationId;
        context.Response.OnStarting(() =>
        {
            context.Response.Headers[HeaderName] = correlationId;
            return Task.CompletedTask;
        });

        var logger = context.RequestServices.GetRequiredService<ILoggerFactory>()
            .CreateLogger<CorrelationIdMiddleware>();
        using (logger.BeginScope(new Dictionary<string, object> { ["CorrelationId"] = correlationId }))
        {
            await next(context);
        }
    }

    /// <summary>Returns the correlation id for the request (or the trace identifier as a fallback).</summary>
    public static string Get(HttpContext context) =>
        context.Items.TryGetValue(ItemKey, out var value) && value is string id
            ? id
            : context.TraceIdentifier;

    private static string ResolveCorrelationId(HttpContext context)
    {
        if (context.Request.Headers.TryGetValue(HeaderName, out var values))
        {
            var candidate = values.ToString();
            if (candidate.Length is > 0 and <= MaxLength && IsSafe(candidate))
            {
                return candidate;
            }
        }

        return Guid.NewGuid().ToString("N", CultureInfo.InvariantCulture);
    }

    private static bool IsSafe(string value) =>
        value.All(c => char.IsAsciiLetterOrDigit(c) || c is '-' or '_' or '.');
}
