namespace CodePilot.Learning;

// Raw, server-side curriculum document shapes. These mirror the embedded JSON
// catalogues (Content/curriculum.{en,tr}.json). Only the Learning service maps
// them to public response DTOs; answer keys and validation patterns never leave
// the server.

public sealed class CurriculumDocument
{
    public CourseDocument Course { get; init; } = new();
    public List<ModuleDocument> Modules { get; init; } = [];
}

public sealed class CourseDocument
{
    public string Slug { get; init; } = string.Empty;
    public string Title { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public string Level { get; init; } = string.Empty;
    public int EstimatedMinutes { get; init; }
}

public sealed class ModuleDocument
{
    public string Slug { get; init; } = string.Empty;
    public string Title { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public List<LessonDocument> Lessons { get; init; } = [];
}

public sealed class LessonDocument
{
    public string Slug { get; init; } = string.Empty;
    public string Title { get; init; } = string.Empty;
    public string Summary { get; init; } = string.Empty;
    public int EstimatedMinutes { get; init; }
    public string Status { get; init; } = "coming-soon";
    public List<string> Objectives { get; init; } = [];
    public List<LessonSection> Sections { get; init; } = [];
    public List<CommonMistake> CommonMistakes { get; init; } = [];
    public List<ExerciseDocument> Exercises { get; init; } = [];

    public bool IsPublished => string.Equals(Status, "published", StringComparison.Ordinal);
}

public sealed class LessonSection
{
    public string Id { get; init; } = string.Empty;
    public string Title { get; init; } = string.Empty;
    public List<ContentBlock> Blocks { get; init; } = [];
}

public sealed class ContentBlock
{
    /// <summary>One of: paragraph, code, list, callout, table.</summary>
    public string Kind { get; init; } = string.Empty;
    public string? Text { get; init; }
    public string? Caption { get; init; }
    public string? Code { get; init; }
    public string? Language { get; init; }
    public string? Tone { get; init; }
    public string? Title { get; init; }
    public List<string>? Items { get; init; }
    public List<string>? Headers { get; init; }
    public List<List<string>>? Rows { get; init; }
}

public sealed class CommonMistake
{
    public string Mistake { get; init; } = string.Empty;
    public string Why { get; init; } = string.Empty;
    public string Fix { get; init; } = string.Empty;
}

public sealed class ExerciseDocument
{
    public string Id { get; init; } = string.Empty;
    /// <summary>One of: single-choice, code.</summary>
    public string Kind { get; init; } = string.Empty;
    public string Title { get; init; } = string.Empty;
    public string Prompt { get; init; } = string.Empty;
    public string? Hint { get; init; }
    public string? StarterCode { get; init; }
    public List<ExerciseOption>? Options { get; init; }
    public string? AnswerKey { get; init; }
    public string CorrectFeedback { get; init; } = string.Empty;
    public string IncorrectFeedback { get; init; } = string.Empty;
    public string? Explanation { get; init; }
    public List<ExerciseRequirement>? Requirements { get; init; }
    public List<ExerciseTemplate>? Templates { get; init; }
}

public sealed class ExerciseTemplate
{
    public string Id { get; init; } = string.Empty;
    public string Label { get; init; } = string.Empty;
    public string Code { get; init; } = string.Empty;
}

public sealed class ExerciseOption
{
    public string Id { get; init; } = string.Empty;
    public string Text { get; init; } = string.Empty;
}

public sealed class ExerciseRequirement
{
    public string Id { get; init; } = string.Empty;
    public string Label { get; init; } = string.Empty;
    public string Pattern { get; init; } = string.Empty;
}
