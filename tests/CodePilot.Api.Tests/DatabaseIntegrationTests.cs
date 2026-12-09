using System.Net;
using CodePilot.Database;
using CodePilot.Database.Entities;
using Microsoft.EntityFrameworkCore;

namespace CodePilot.Api.Tests;

public sealed class DatabaseIntegrationTests
{
    private static string ConnectionString => TestConnectionStrings.Database!;

    [DatabaseFact]
    public async Task Migration_Applies_And_SchemaInfo_IsQueryable()
    {
        var options = new DbContextOptionsBuilder<CodePilotDbContext>()
            .UseNpgsql(ConnectionString)
            .Options;
        await using var db = new CodePilotDbContext(options);

        await db.Database.MigrateAsync();

        var applied = await db.Database.GetAppliedMigrationsAsync();
        Assert.NotEmpty(applied);

        var marker = new SchemaInfo
        {
            Version = $"test-{Guid.NewGuid():N}",
            AppliedAtUtc = DateTimeOffset.UtcNow,
        };
        db.SchemaInfos.Add(marker);
        await db.SaveChangesAsync();

        Assert.True(await db.SchemaInfos.AnyAsync(x => x.Id == marker.Id));
    }

    [DatabaseFact]
    public async Task Healthz_IsHealthy_WhenDatabaseAvailable()
    {
        using var app = TestApp.Create(ConnectionString);
        using var client = app.CreateClient();

        var response = await client.GetAsync("/healthz");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("Healthy", await response.Content.ReadAsStringAsync());
    }
}
