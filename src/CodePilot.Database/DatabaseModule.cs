namespace CodePilot.Database;

/// <summary>
/// Namespace anchor and stable seam for the data-access module. PostgreSQL +
/// EF Core, the DbContext and migrations land in a later milestone (see ROADMAP
/// Phase 1 and ADR-0002); this module intentionally contains no behavior yet.
/// </summary>
public static class DatabaseModule
{
    /// <summary>Stable module identifier used for diagnostics and health output.</summary>
    public const string Name = "CodePilot.Database";
}
