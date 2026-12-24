using CodePilot.Api.Authorization;
using CodePilot.Api.Endpoints;
using CodePilot.Api.ErrorHandling;
using CodePilot.Api.Identity;
using CodePilot.Api.Middleware;
using CodePilot.Api.RateLimiting;
using CodePilot.AI;
using CodePilot.Database;
using CodePilot.Execution;
using CodePilot.Identity;
using CodePilot.Learning;
using Microsoft.AspNetCore.Localization;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// The database connection string comes from configuration/environment only; it
// is never committed. Fail fast if it is missing so a misconfigured environment
// is obvious. See docs/operations/local-development.md.
var connectionString = builder.Configuration.GetConnectionString("CodePilot");
if (string.IsNullOrWhiteSpace(connectionString))
{
    throw new InvalidOperationException(
        "Connection string 'CodePilot' is not configured. Set the environment variable " +
        "'ConnectionStrings__CodePilot' (see docs/operations/local-development.md).");
}

// CORS: allowed origins come from configuration so environments differ without code
// changes (development default lives in appsettings.json).
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy => policy
        .WithOrigins(allowedOrigins)
        .AllowAnyHeader()
        .AllowAnyMethod()
        .AllowCredentials());
});

builder.Services.AddDbContext<CodePilotDbContext>(options => options.UseNpgsql(connectionString));

builder.Services
    .AddHealthChecks()
    .AddDbContextCheck<CodePilotDbContext>("database", tags: ["ready", "db"]);

// Centralized error handling: RFC 9457 ProblemDetails with a correlation id.
builder.Services.AddProblemDetails(options =>
{
    options.CustomizeProblemDetails = context =>
        context.ProblemDetails.Extensions["traceId"] = CorrelationIdMiddleware.Get(context.HttpContext);
});
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();

// API-level localization (English default; Turkish supported).
builder.Services.AddLocalization();
builder.Services.Configure<RequestLocalizationOptions>(options =>
{
    string[] supported = ["en", "tr"];
    options.SetDefaultCulture("en");
    options.AddSupportedCultures(supported);
    options.AddSupportedUICultures(supported);
});

// OpenAPI documentation for the versioned API (/openapi/v1.json).
builder.Services.AddOpenApi();

// Identity + cookie authentication + antiforgery, and per-IP rate limiting.
builder.Services.AddApiIdentity(builder.Configuration, builder.Environment);
builder.Services.AddApiRateLimiting(builder.Configuration);
builder.Services.AddLearningModule();

var app = builder.Build();

app.UseMiddleware<CorrelationIdMiddleware>();
app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseRequestLocalization();
app.UseRateLimiter();
app.UseCors();
app.UseAuthentication();
app.UseAuthorization();

// Liveness endpoint: process is up. Deliberately does NOT touch the database.
// Public by contract (explicit opt-in past the default-deny fallback policy).
app.MapGet("/health", () => Results.Ok(new
{
    status = "healthy",
    service = "CodePilot.Api",
    modules = new[]
    {
        AiModule.Name,
        DatabaseModule.Name,
        ExecutionModule.Name,
        IdentityModule.Name,
        LearningModule.Name,
    },
    utc = DateTimeOffset.UtcNow,
})).AllowAnonymous();

// Readiness endpoint: includes the database health check. Returns 503 when the
// database is unavailable. Public by contract.
app.MapHealthChecks("/healthz").AllowAnonymous();

app.MapApiV1();
app.MapAuthEndpoints();
app.MapLearningEndpoints();
app.MapAuthorizationTestEndpoints(app.Configuration);
app.MapFaultInjection(app.Configuration);

// OpenAPI document access is an explicit decision: anonymous in Development
// (developer convenience), and requiring an authenticated user in every other
// environment (default-deny posture).
var openApi = app.MapOpenApi();
if (app.Environment.IsDevelopment())
{
    openApi.AllowAnonymous();
}
else
{
    openApi.RequireAuthorization(AuthorizationPolicies.AuthenticatedUser);
}

// Default-deny: unmatched routes must keep returning 404 (the routing contract),
// not be turned into 401 by the fallback policy. This anonymous catch-all produces
// the same ProblemDetails 404 as before (via UseStatusCodePages) and is mapped with
// the lowest route precedence, so it only matches requests no other endpoint handles.
app.MapFallback(static context =>
{
    context.Response.StatusCode = StatusCodes.Status404NotFound;
    return Task.CompletedTask;
}).AllowAnonymous();

app.Run();

/// <summary>Exposed so integration tests can host the app via WebApplicationFactory.</summary>
public partial class Program;
