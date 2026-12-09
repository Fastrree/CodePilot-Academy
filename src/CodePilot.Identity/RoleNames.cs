namespace CodePilot.Identity;

/// <summary>
/// The approved role names (lowercase). These are the only roles the system uses;
/// use these constants instead of string literals. Roles are seeded deterministically
/// and idempotently via the EF Core migration (no user accounts are seeded).
/// </summary>
public static class RoleNames
{
    public const string Learner = "learner";
    public const string ContentEditor = "content-editor";
    public const string Administrator = "administrator";

    public static readonly IReadOnlyList<string> All = [Learner, ContentEditor, Administrator];
}
