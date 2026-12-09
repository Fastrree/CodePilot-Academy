using CodePilot.AI;
using CodePilot.Database;
using CodePilot.Execution;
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
        .AllowAnyMethod());
});

builder.Services.AddDbContext<CodePilotDbContext>(options => options.UseNpgsql(connectionString));

builder.Services
    .AddHealthChecks()
    .AddDbContextCheck<CodePilotDbContext>("database", tags: ["ready", "db"]);

var app = builder.Build();

app.UseCors();

// Liveness endpoint: process is up. Deliberately does NOT touch the database.
app.MapGet("/health", () => Results.Ok(new
{
    status = "healthy",
    service = "CodePilot.Api",
    modules = new[] { AiModule.Name, DatabaseModule.Name, ExecutionModule.Name },
    utc = DateTimeOffset.UtcNow,
}));

// Readiness endpoint: includes the database health check. Returns 503 when the
// database is unavailable.
app.MapHealthChecks("/healthz");

app.Run();

/// <summary>Exposed so integration tests can host the app via WebApplicationFactory.</summary>
public partial class Program;
