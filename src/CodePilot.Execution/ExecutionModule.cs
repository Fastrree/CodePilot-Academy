namespace CodePilot.Execution;

/// <summary>
/// Namespace anchor and stable seam for the isolated code-execution module. The
/// sandbox, resource limits and real .NET compile/run pipeline land in a later
/// milestone (see ROADMAP Phase 4 and ADR-0004); this module intentionally
/// contains no behavior yet.
/// </summary>
public static class ExecutionModule
{
    /// <summary>Stable module identifier used for diagnostics and health output.</summary>
    public const string Name = "CodePilot.Execution";
}
