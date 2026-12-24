namespace CodePilot.Database.Entities;

/// <summary>
/// Per-user progress for one published lesson. The composite key (user id, lesson
/// slug) makes marking viewed/completed idempotent; ownership is always derived
/// from the authenticated user, never from client input. Content lives in the
/// Learning module's versioned catalog, so only the slug is stored here.
/// </summary>
public sealed class LessonProgress
{
    public Guid UserId { get; set; }

    public string LessonSlug { get; set; } = string.Empty;

    public DateTimeOffset LastViewedAtUtc { get; set; }

    public DateTimeOffset? CompletedAtUtc { get; set; }
}
