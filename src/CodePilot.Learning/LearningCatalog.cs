using System.Text.Json;
using System.Text.RegularExpressions;

namespace CodePilot.Learning;

/// <summary>One lesson together with the module it belongs to (catalog order preserved).</summary>
public sealed record LessonEntry(ModuleDocument Module, LessonDocument Lesson);

public interface ILearningCatalog
{
    /// <summary>Maps any requested culture name to a supported catalog locale (en/tr).</summary>
    string ResolveLocale(string? locale);

    CurriculumDocument GetCurriculum(string locale);

    /// <summary>Every lesson (published and coming-soon) in curriculum order.</summary>
    IReadOnlyList<LessonEntry> GetLessons(string locale);

    /// <summary>Returns the lesson only when it exists and is published.</summary>
    LessonEntry? FindPublishedLesson(string locale, string slug);

    /// <summary>The next published lesson after <paramref name="slug"/>, if any.</summary>
    LessonLinkResponse? GetNextPublishedLesson(string locale, string slug);
}

/// <summary>
/// Loads the embedded, server-owned EN/TR curriculum catalogues at startup and
/// rejects structurally invalid or mismatched content immediately (fail fast).
/// The catalogues are static data; no database or filesystem access is needed.
/// </summary>
public sealed class LearningCatalog : ILearningCatalog
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true,
        ReadCommentHandling = JsonCommentHandling.Skip,
    };

    private readonly IReadOnlyDictionary<string, CurriculumDocument> _documents;
    private readonly IReadOnlyDictionary<string, IReadOnlyList<LessonEntry>> _lessons;

    public LearningCatalog()
    {
        var assembly = typeof(LearningCatalog).Assembly;
        var names = assembly.GetManifestResourceNames();

        _documents = new Dictionary<string, CurriculumDocument>(StringComparer.Ordinal)
        {
            ["en"] = Load(assembly, names, "en"),
            ["tr"] = Load(assembly, names, "tr"),
        };

        foreach (var (locale, document) in _documents)
        {
            ValidateDocument(document, locale);
        }

        ValidateParity(_documents["en"], _documents["tr"]);

        _lessons = _documents.ToDictionary(
            pair => pair.Key,
            pair => (IReadOnlyList<LessonEntry>)pair.Value.Modules
                .SelectMany(module => module.Lessons.Select(lesson => new LessonEntry(module, lesson)))
                .ToList(),
            StringComparer.Ordinal);
    }

    public string ResolveLocale(string? locale)
    {
        if (!string.IsNullOrWhiteSpace(locale) &&
            locale.Trim().StartsWith("tr", StringComparison.OrdinalIgnoreCase))
        {
            return "tr";
        }

        return "en";
    }

    public CurriculumDocument GetCurriculum(string locale) => _documents[ResolveLocale(locale)];

    public IReadOnlyList<LessonEntry> GetLessons(string locale) => _lessons[ResolveLocale(locale)];

    public LessonEntry? FindPublishedLesson(string locale, string slug) =>
        GetLessons(locale).FirstOrDefault(entry =>
            entry.Lesson.IsPublished && string.Equals(entry.Lesson.Slug, slug, StringComparison.Ordinal));

    public LessonLinkResponse? GetNextPublishedLesson(string locale, string slug)
    {
        var published = GetLessons(locale).Where(entry => entry.Lesson.IsPublished).ToList();
        var index = published.FindIndex(entry => string.Equals(entry.Lesson.Slug, slug, StringComparison.Ordinal));
        if (index < 0 || index + 1 >= published.Count)
        {
            return null;
        }

        var next = published[index + 1].Lesson;
        return new LessonLinkResponse(next.Slug, next.Title);
    }

    private static CurriculumDocument Load(System.Reflection.Assembly assembly, string[] names, string locale)
    {
        var suffix = $"curriculum-{locale}.json";
        var resourceName = names.FirstOrDefault(name => name.EndsWith(suffix, StringComparison.OrdinalIgnoreCase))
            ?? throw new InvalidOperationException($"Embedded curriculum resource '{suffix}' was not found.");

        using var stream = assembly.GetManifestResourceStream(resourceName)
            ?? throw new InvalidOperationException($"Embedded curriculum resource '{resourceName}' could not be opened.");
        return JsonSerializer.Deserialize<CurriculumDocument>(stream, JsonOptions)
            ?? throw new InvalidOperationException($"Curriculum resource '{resourceName}' is empty.");
    }

    private static void ValidateDocument(CurriculumDocument document, string locale)
    {
        static void Require(bool condition, string message, string localeName)
        {
            if (!condition)
            {
                throw new InvalidOperationException($"Invalid curriculum ({localeName}): {message}");
            }
        }

        static void RequireText(string? value, string field, string localeName) =>
            Require(!string.IsNullOrWhiteSpace(value), $"{field} is required", localeName);

        Require(document.Course is not null, "course is required", locale);
        RequireText(document.Course!.Slug, "course.slug", locale);
        RequireText(document.Course.Title, "course.title", locale);
        RequireText(document.Course.Description, "course.description", locale);
        RequireText(document.Course.Level, "course.level", locale);
        Require(document.Course.EstimatedMinutes > 0, "course.estimatedMinutes must be positive", locale);
        Require(document.Modules.Count > 0, "at least one module is required", locale);

        var moduleSlugs = new HashSet<string>(StringComparer.Ordinal);
        var lessonSlugs = new HashSet<string>(StringComparer.Ordinal);

        foreach (var module in document.Modules)
        {
            RequireText(module.Slug, "module.slug", locale);
            RequireText(module.Title, $"module '{module.Slug}' title", locale);
            RequireText(module.Description, $"module '{module.Slug}' description", locale);
            Require(moduleSlugs.Add(module.Slug), $"duplicate module slug '{module.Slug}'", locale);
            Require(module.Lessons.Count > 0, $"module '{module.Slug}' must contain lessons", locale);

            foreach (var lesson in module.Lessons)
            {
                var prefix = $"lesson '{lesson.Slug}'";
                RequireText(lesson.Slug, "lesson.slug", locale);
                RequireText(lesson.Title, $"{prefix} title", locale);
                RequireText(lesson.Summary, $"{prefix} summary", locale);
                Require(lesson.EstimatedMinutes > 0, $"{prefix} estimatedMinutes must be positive", locale);
                Require(lessonSlugs.Add(lesson.Slug), $"duplicate lesson slug '{lesson.Slug}'", locale);
                Require(lesson.Status is "published" or "coming-soon", $"{prefix} has unknown status '{lesson.Status}'", locale);
                Require(lesson.Objectives.Count > 0 && lesson.Objectives.All(objective => !string.IsNullOrWhiteSpace(objective)),
                    $"{prefix} must have non-empty objectives", locale);

                if (!lesson.IsPublished)
                {
                    Require(lesson.Sections.Count == 0 && lesson.CommonMistakes.Count == 0 && lesson.Exercises.Count == 0,
                        $"{prefix} is coming-soon and must not ship lesson content", locale);
                    continue;
                }

                Require(lesson.Sections.Count > 0, $"{prefix} must have sections", locale);
                Require(lesson.CommonMistakes.Count > 0, $"{prefix} must have common mistakes", locale);
                Require(lesson.Exercises.Count > 0, $"{prefix} must have exercises", locale);

                var sectionIds = new HashSet<string>(StringComparer.Ordinal);
                foreach (var section in lesson.Sections)
                {
                    RequireText(section.Id, $"{prefix} section.id", locale);
                    RequireText(section.Title, $"{prefix} section '{section.Id}' title", locale);
                    Require(sectionIds.Add(section.Id), $"{prefix} duplicate section id '{section.Id}'", locale);
                    Require(section.Blocks.Count > 0, $"{prefix} section '{section.Id}' must have blocks", locale);

                    foreach (var block in section.Blocks)
                    {
                        ValidateBlock(block, $"{prefix} section '{section.Id}'", locale);
                    }
                }

                foreach (var mistake in lesson.CommonMistakes)
                {
                    RequireText(mistake.Mistake, $"{prefix} mistake", locale);
                    RequireText(mistake.Why, $"{prefix} mistake.why", locale);
                    RequireText(mistake.Fix, $"{prefix} mistake.fix", locale);
                }

                var exerciseIds = new HashSet<string>(StringComparer.Ordinal);
                foreach (var exercise in lesson.Exercises)
                {
                    ValidateExercise(exercise, lesson.Slug, locale);
                    Require(exerciseIds.Add(exercise.Id), $"{prefix} duplicate exercise id '{exercise.Id}'", locale);
                }
            }
        }
    }

    private static void ValidateBlock(ContentBlock block, string prefix, string locale)
    {
        static void Require(bool condition, string message, string localeName)
        {
            if (!condition)
            {
                throw new InvalidOperationException($"Invalid curriculum ({localeName}): {message}");
            }
        }

        switch (block.Kind)
        {
            case "paragraph":
                Require(!string.IsNullOrWhiteSpace(block.Text), $"{prefix} paragraph needs text", locale);
                break;
            case "code":
                Require(!string.IsNullOrWhiteSpace(block.Code), $"{prefix} code block needs code", locale);
                break;
            case "list":
                Require(block.Items is { Count: > 0 } && block.Items.All(item => !string.IsNullOrWhiteSpace(item)),
                    $"{prefix} list needs items", locale);
                break;
            case "callout":
                Require(!string.IsNullOrWhiteSpace(block.Title) && !string.IsNullOrWhiteSpace(block.Text),
                    $"{prefix} callout needs title and text", locale);
                Require(block.Tone is "tip" or "note" or "warning", $"{prefix} callout tone must be tip/note/warning", locale);
                break;
            case "table":
                Require(block.Headers is { Count: > 0 } && block.Headers.All(header => !string.IsNullOrWhiteSpace(header)),
                    $"{prefix} table needs headers", locale);
                Require(block.Rows is { Count: > 0 } && block.Rows.All(row => row.Count == block.Headers!.Count),
                    $"{prefix} table rows must match header count", locale);
                break;
            default:
                throw new InvalidOperationException($"Invalid curriculum ({locale}): {prefix} has unknown block kind '{block.Kind}'.");
        }
    }

    private static void ValidateExercise(ExerciseDocument exercise, string lessonSlug, string locale)
    {
        static void Require(bool condition, string message, string localeName)
        {
            if (!condition)
            {
                throw new InvalidOperationException($"Invalid curriculum ({localeName}): {message}");
            }
        }

        var prefix = $"lesson '{lessonSlug}' exercise '{exercise.Id}'";
        Require(!string.IsNullOrWhiteSpace(exercise.Id), $"lesson '{lessonSlug}' exercise.id is required", locale);
        Require(!string.IsNullOrWhiteSpace(exercise.Title), $"{prefix} title is required", locale);
        Require(!string.IsNullOrWhiteSpace(exercise.Prompt), $"{prefix} prompt is required", locale);
        Require(!string.IsNullOrWhiteSpace(exercise.CorrectFeedback), $"{prefix} correctFeedback is required", locale);
        Require(!string.IsNullOrWhiteSpace(exercise.IncorrectFeedback), $"{prefix} incorrectFeedback is required", locale);
        Require(!string.IsNullOrWhiteSpace(exercise.Explanation), $"{prefix} explanation is required", locale);

        switch (exercise.Kind)
        {
            case "single-choice":
                Require(exercise.Options is { Count: >= 2 }, $"{prefix} needs at least two options", locale);
                var optionIds = exercise.Options!.Select(option => option.Id).ToList();
                Require(optionIds.All(id => !string.IsNullOrWhiteSpace(id)) && optionIds.Distinct(StringComparer.Ordinal).Count() == optionIds.Count,
                    $"{prefix} option ids must be unique and non-empty", locale);
                Require(exercise.Options!.All(option => !string.IsNullOrWhiteSpace(option.Text)), $"{prefix} option text is required", locale);
                Require(!string.IsNullOrWhiteSpace(exercise.AnswerKey) && optionIds.Contains(exercise.AnswerKey, StringComparer.Ordinal),
                    $"{prefix} answerKey must match an option id", locale);
                Require(exercise.Requirements is null or { Count: 0 }, $"{prefix} single-choice cannot have requirements", locale);
                Require(exercise.Templates is null or { Count: 0 }, $"{prefix} single-choice cannot have templates", locale);
                break;

            case "code":
                Require(exercise.Options is null or { Count: 0 }, $"{prefix} code exercise cannot have options", locale);
                Require(string.IsNullOrWhiteSpace(exercise.AnswerKey), $"{prefix} code exercise uses requirements, not answerKey", locale);
                Require(exercise.Requirements is { Count: > 0 }, $"{prefix} needs requirements", locale);
                if (exercise.Templates is { Count: > 0 })
                {
                    var templateIds = exercise.Templates.Select(template => template.Id).ToList();
                    Require(templateIds.All(id => !string.IsNullOrWhiteSpace(id)) &&
                            templateIds.Distinct(StringComparer.Ordinal).Count() == templateIds.Count,
                        $"{prefix} template ids must be unique and non-empty", locale);
                    foreach (var template in exercise.Templates)
                    {
                        Require(!string.IsNullOrWhiteSpace(template.Label), $"{prefix} template '{template.Id}' label is required", locale);
                        Require(!string.IsNullOrWhiteSpace(template.Code), $"{prefix} template '{template.Id}' code is required", locale);
                    }
                }
                var requirementIds = exercise.Requirements!.Select(requirement => requirement.Id).ToList();
                Require(requirementIds.All(id => !string.IsNullOrWhiteSpace(id)) &&
                        requirementIds.Distinct(StringComparer.Ordinal).Count() == requirementIds.Count,
                    $"{prefix} requirement ids must be unique and non-empty", locale);
                foreach (var requirement in exercise.Requirements!)
                {
                    Require(!string.IsNullOrWhiteSpace(requirement.Label), $"{prefix} requirement '{requirement.Id}' label is required", locale);
                    Require(!string.IsNullOrWhiteSpace(requirement.Pattern), $"{prefix} requirement '{requirement.Id}' pattern is required", locale);
                    try
                    {
                        _ = new Regex(requirement.Pattern, RegexOptions.CultureInvariant, TimeSpan.FromMilliseconds(200));
                    }
                    catch (ArgumentException exception)
                    {
                        throw new InvalidOperationException(
                            $"Invalid curriculum ({locale}): {prefix} requirement '{requirement.Id}' has an invalid pattern.",
                            exception);
                    }
                }

                break;

            default:
                throw new InvalidOperationException($"Invalid curriculum ({locale}): {prefix} has unknown kind '{exercise.Kind}'.");
        }
    }

    private static void ValidateParity(CurriculumDocument english, CurriculumDocument turkish)
    {
        static void Require(bool condition, string message)
        {
            if (!condition)
            {
                throw new InvalidOperationException($"Curriculum EN/TR mismatch: {message}");
            }
        }

        Require(english.Course.Slug == turkish.Course.Slug, "course slug differs");
        Require(english.Modules.Count == turkish.Modules.Count, "module count differs");

        for (var moduleIndex = 0; moduleIndex < english.Modules.Count; moduleIndex++)
        {
            var enModule = english.Modules[moduleIndex];
            var trModule = turkish.Modules[moduleIndex];
            Require(enModule.Slug == trModule.Slug, $"module slug differs at index {moduleIndex}");
            Require(enModule.Lessons.Count == trModule.Lessons.Count,
                $"lesson count differs for module '{enModule.Slug}'");

            for (var lessonIndex = 0; lessonIndex < enModule.Lessons.Count; lessonIndex++)
            {
                var enLesson = enModule.Lessons[lessonIndex];
                var trLesson = trModule.Lessons[lessonIndex];
                Require(enLesson.Slug == trLesson.Slug, $"lesson slug differs at module '{enModule.Slug}' index {lessonIndex}");
                Require(enLesson.Status == trLesson.Status, $"lesson status differs for '{enLesson.Slug}'");
                Require(enLesson.EstimatedMinutes == trLesson.EstimatedMinutes, $"lesson duration differs for '{enLesson.Slug}'");
                Require(enLesson.Sections.Count == trLesson.Sections.Count, $"section count differs for '{enLesson.Slug}'");
                Require(enLesson.CommonMistakes.Count == trLesson.CommonMistakes.Count, $"common mistake count differs for '{enLesson.Slug}'");
                Require(enLesson.Exercises.Count == trLesson.Exercises.Count, $"exercise count differs for '{enLesson.Slug}'");

                for (var sectionIndex = 0; sectionIndex < enLesson.Sections.Count; sectionIndex++)
                {
                    var enSection = enLesson.Sections[sectionIndex];
                    var trSection = trLesson.Sections[sectionIndex];
                    Require(enSection.Id == trSection.Id, $"section id differs for '{enLesson.Slug}' index {sectionIndex}");
                    Require(enSection.Blocks.Count == trSection.Blocks.Count,
                        $"block count differs for '{enLesson.Slug}' section '{enSection.Id}'");
                    for (var blockIndex = 0; blockIndex < enSection.Blocks.Count; blockIndex++)
                    {
                        Require(enSection.Blocks[blockIndex].Kind == trSection.Blocks[blockIndex].Kind,
                            $"block kind differs for '{enLesson.Slug}' section '{enSection.Id}' index {blockIndex}");
                        Require((enSection.Blocks[blockIndex].Items?.Count ?? 0) == (trSection.Blocks[blockIndex].Items?.Count ?? 0),
                            $"list item count differs for '{enLesson.Slug}' section '{enSection.Id}' index {blockIndex}");
                        Require((enSection.Blocks[blockIndex].Headers?.Count ?? 0) == (trSection.Blocks[blockIndex].Headers?.Count ?? 0),
                            $"table header count differs for '{enLesson.Slug}' section '{enSection.Id}' index {blockIndex}");
                        Require((enSection.Blocks[blockIndex].Rows?.Count ?? 0) == (trSection.Blocks[blockIndex].Rows?.Count ?? 0),
                            $"table row count differs for '{enLesson.Slug}' section '{enSection.Id}' index {blockIndex}");
                    }
                }

                for (var exerciseIndex = 0; exerciseIndex < enLesson.Exercises.Count; exerciseIndex++)
                {
                    var enExercise = enLesson.Exercises[exerciseIndex];
                    var trExercise = trLesson.Exercises[exerciseIndex];
                    Require(enExercise.Id == trExercise.Id, $"exercise id differs for '{enLesson.Slug}' index {exerciseIndex}");
                    Require(enExercise.Kind == trExercise.Kind, $"exercise kind differs for '{enExercise.Id}'");
                    Require(enExercise.AnswerKey == trExercise.AnswerKey, $"exercise answerKey differs for '{enExercise.Id}'");
                    Require((enExercise.Options?.Count ?? 0) == (trExercise.Options?.Count ?? 0), $"exercise options differ for '{enExercise.Id}'");
                    for (var optionIndex = 0; optionIndex < (enExercise.Options?.Count ?? 0); optionIndex++)
                    {
                        Require(enExercise.Options![optionIndex].Id == trExercise.Options![optionIndex].Id,
                            $"option id differs for '{enExercise.Id}' index {optionIndex}");
                    }

                    Require((enExercise.Requirements?.Count ?? 0) == (trExercise.Requirements?.Count ?? 0),
                        $"exercise requirements differ for '{enExercise.Id}'");
                    for (var requirementIndex = 0; requirementIndex < (enExercise.Requirements?.Count ?? 0); requirementIndex++)
                    {
                        var enRequirement = enExercise.Requirements![requirementIndex];
                        var trRequirement = trExercise.Requirements![requirementIndex];
                        Require(enRequirement.Id == trRequirement.Id, $"requirement id differs for '{enExercise.Id}' index {requirementIndex}");
                        Require(enRequirement.Pattern == trRequirement.Pattern, $"requirement pattern differs for '{enExercise.Id}' requirement '{enRequirement.Id}'");
                    }

                    Require((enExercise.Templates?.Count ?? 0) == (trExercise.Templates?.Count ?? 0),
                        $"exercise templates differ for '{enExercise.Id}'");
                    for (var templateIndex = 0; templateIndex < (enExercise.Templates?.Count ?? 0); templateIndex++)
                    {
                        var enTemplate = enExercise.Templates![templateIndex];
                        var trTemplate = trExercise.Templates![templateIndex];
                        Require(enTemplate.Id == trTemplate.Id, $"template id differs for '{enExercise.Id}' index {templateIndex}");
                        Require(enTemplate.Code == trTemplate.Code, $"template code differs for '{enExercise.Id}' template '{enTemplate.Id}'");
                    }
                }
            }
        }
    }
}
