using CodePilot.AI;
using CodePilot.Database;
using CodePilot.Execution;

var builder = WebApplication.CreateBuilder(args);

// CORS: allowed origins come from configuration so environments differ without code
// changes (development default lives in appsettings.json).
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy => policy
        .WithOrigins(allowedOrigins)
        .AllowAnyHeader()
        .AllowAnyMethod());
});

builder.Services.AddHealthChecks();

var app = builder.Build();

app.UseCors();

// Liveness endpoint: JSON, reports the service and the loaded modules.
app.MapGet("/health", () => Results.Ok(new
{
    status = "healthy",
    service = "CodePilot.Api",
    modules = new[] { AiModule.Name, DatabaseModule.Name, ExecutionModule.Name },
    utc = DateTimeOffset.UtcNow,
}));

// Readiness endpoint backed by the health-check middleware (plain-text "Healthy").
app.MapHealthChecks("/healthz");

app.Run();

/// <summary>Exposed so integration tests can host the app via WebApplicationFactory.</summary>
public partial class Program;
