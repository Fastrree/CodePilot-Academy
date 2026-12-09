using CodePilot.Database.Entities;
using Microsoft.EntityFrameworkCore;

namespace CodePilot.Database;

/// <summary>
/// The application database context (PostgreSQL via Npgsql). It currently contains
/// only infrastructure metadata; product entities are added in later milestones.
/// </summary>
public sealed class CodePilotDbContext(DbContextOptions<CodePilotDbContext> options)
    : DbContext(options)
{
    public DbSet<SchemaInfo> SchemaInfos => Set<SchemaInfo>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(CodePilotDbContext).Assembly);
        base.OnModelCreating(modelBuilder);
    }
}
