namespace CodePilot.Learning;

// Public response DTOs returned by the learning API. Entities are never exposed
// directly and server-only fields (answer keys, validation regexes) are omitted.

public sealed record CurriculumResponse(
    CourseResponse Course,
    IReadOnlyList<ModuleResponse> Modules,
    LearningProgressSummary Progress);

public sealed record CourseResponse(
    string Slug,
    string Title,
    string Description,
    string Level,
    int EstimatedMinutes);

public sealed record ModuleResponse(
    string Slug,
    string Title,
    string Description,
    IReadOnlyList<LessonSummaryResponse> Lessons);

public sealed record LessonSummaryResponse(
    string Slug,
    string Title,
    string Summary,
    int EstimatedMinutes,
    string Status,
    IReadOnlyList<string> Objectives,
    bool Completed,
    DateTimeOffset? LastViewedAtUtc);

public sealed record LearningProgressSummary(
    int CompletedLessons,
    int TotalLessons,
    int PercentComplete,
    string? LastLessonSlug,
    string? ContinueLessonSlug);

public sealed record LessonDetailResponse(
    string Slug,
    string Title,
    string Summary,
    int EstimatedMinutes,
    string ModuleSlug,
    string ModuleTitle,
    IReadOnlyList<string> Objectives,
    IReadOnlyList<LessonSectionResponse> Sections,
    IReadOnlyList<CommonMistakeResponse> CommonMistakes,
    IReadOnlyList<ExerciseResponse> Exercises,
    LessonProgressResponse Progress,
    LessonLinkResponse? NextLesson);

public sealed record LessonSectionResponse(
    string Id,
    string Title,
    IReadOnlyList<ContentBlockResponse> Blocks);

public sealed record ContentBlockResponse(
    string Kind,
    string? Text,
    string? Caption,
    string? Code,
    string? Language,
    string? Tone,
    string? Title,
    IReadOnlyList<string>? Items,
    IReadOnlyList<string>? Headers,
    IReadOnlyList<IReadOnlyList<string>>? Rows);

public sealed record CommonMistakeResponse(string Mistake, string Why, string Fix);

public sealed record ExerciseResponse(
    string Id,
    string Kind,
    string Title,
    string Prompt,
    string? Hint,
    string? StarterCode,
    IReadOnlyList<ExerciseOptionResponse>? Options,
    IReadOnlyList<string>? RequirementLabels,
    IReadOnlyList<ExerciseTemplateResponse>? Templates);

public sealed record ExerciseOptionResponse(string Id, string Text);

public sealed record ExerciseTemplateResponse(string Id, string Label, string Code);

public sealed record LessonProgressResponse(
    bool Completed,
    DateTimeOffset? CompletedAtUtc,
    DateTimeOffset? LastViewedAtUtc);

public sealed record LessonLinkResponse(string Slug, string Title);

public sealed record ExerciseCheckResponse(
    bool Correct,
    string Kind,
    bool StaticCheck,
    string Message,
    string? Explanation,
    IReadOnlyList<ExerciseRequirementResult> Requirements);

public sealed record ExerciseRequirementResult(string Id, string Label, bool Satisfied);
