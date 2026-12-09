using CodePilot.Database.Entities;
using CodePilot.Identity;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace CodePilot.Database;

/// <summary>
/// The single application database context (PostgreSQL via Npgsql). It derives from
/// <see cref="IdentityDbContext{TUser,TRole,TKey}"/> so ASP.NET Core Identity tables
/// live in the same database/schema; there is no second DbContext for Identity.
/// </summary>
public sealed class CodePilotDbContext(DbContextOptions<CodePilotDbContext> options)
    : IdentityDbContext<ApplicationUser, IdentityRole<Guid>, Guid>(options)
{
    public DbSet<SchemaInfo> SchemaInfos => Set<SchemaInfo>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Identity mappings first, then our own configurations (additive).
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(CodePilotDbContext).Assembly);
    }
}
