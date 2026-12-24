namespace CodePilot.Learning;

/// <summary>
/// Namespace anchor for the Learning module: server-owned curriculum content,
/// learner progress and static exercise checks. The module depends on
/// <c>CodePilot.Database</c> (persistence) and <c>CodePilot.Identity</c>
/// (<see cref="IUserContext"/>); it never references <c>CodePilot.Api</c>.
/// </summary>
public static class LearningModule
{
    /// <summary>Stable module identifier used for diagnostics and health output.</summary>
    public const string Name = "CodePilot.Learning";
}
