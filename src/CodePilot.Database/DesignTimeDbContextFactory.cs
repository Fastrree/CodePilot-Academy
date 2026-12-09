using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace CodePilot.Database;

/// <summary>
/// Design-time factory used by <c>dotnet ef</c> commands (for example
/// <c>migrations add</c>). It never needs a live database: the connection string
/// is used only to build the provider/model. A placeholder is used when
/// <c>ConnectionStrings__CodePilot</c> is not set, and it never contains a real
/// password.
/// </summary>
public sealed class DesignTimeDbContextFactory : IDesignTimeDbContextFactory<CodePilotDbContext>
{
    public CodePilotDbContext CreateDbContext(string[] args)
    {
        var connectionString =
            Environment.GetEnvironmentVariable("ConnectionStrings__CodePilot")
            ?? "Host=localhost;Port=5432;Database=codepilot;Username=codepilot";

        var options = new DbContextOptionsBuilder<CodePilotDbContext>()
            .UseNpgsql(connectionString)
            .Options;

        return new CodePilotDbContext(options);
    }
}
