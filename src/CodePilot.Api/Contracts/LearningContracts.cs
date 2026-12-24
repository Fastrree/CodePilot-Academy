using System.ComponentModel.DataAnnotations;

namespace CodePilot.Api.Contracts;

/// <summary>Marks a published lesson as completed or clears the completion flag.</summary>
public sealed class SetLessonCompletionRequest
{
    [Required]
    public bool? Completed { get; set; }
}

/// <summary>
/// Answer for a static exercise check. For single-choice exercises this is the
/// selected option id; for code exercises it is the submitted source text. The
/// code is checked statically and is never executed.
/// </summary>
public sealed class CheckExerciseRequest
{
    [Required]
    [StringLength(4000, MinimumLength = 1)]
    public string Answer { get; set; } = string.Empty;
}
