using System.Text.RegularExpressions;
using CodePilot.Database;
using CodePilot.Database.Entities;
using CodePilot.Identity;
using Microsoft.EntityFrameworkCore;

namespace CodePilot.Learning;

/// <summary>
/// Application service for the learning experience: localized curriculum/lesson
/// content, per-user progress (derived from the authenticated <see cref="IUserContext"/>,
/// never from request data) and static exercise checks. Code is never executed here.
/// </summary>
public sealed class LearningService(
    CodePilotDbContext db,
    IUserContext userContext,
    ILearningCatalog catalog,
    TimeProvider timeProvider)
{
    private static readonly TimeSpan RegexTimeout = TimeSpan.FromMilliseconds(200);

    public async Task<CurriculumResponse> GetCurriculumAsync(string locale, CancellationToken cancellationToken)
    {
        var userId = RequireUserId();
        var normalized = catalog.ResolveLocale(locale);
        var document = catalog.GetCurriculum(normalized);
        var lessons = catalog.GetLessons(normalized);
        var publishedSlugs = lessons
            .Where(entry => entry.Lesson.IsPublished)
            .Select(entry => entry.Lesson.Slug)
            .ToHashSet(StringComparer.Ordinal);

        var rows = await db.LessonProgress
            .AsNoTracking()
            .Where(progress => progress.UserId == userId)
            .ToListAsync(cancellationToken);

        var progressBySlug = rows
            .Where(row => publishedSlugs.Contains(row.LessonSlug))
            .ToDictionary(row => row.LessonSlug, StringComparer.Ordinal);

        var modules = document.Modules
            .Select(module => new ModuleResponse(
                module.Slug,
                module.Title,
                module.Description,
                module.Lessons
                    .Select(lesson =>
                    {
                        progressBySlug.TryGetValue(lesson.Slug, out var row);
                        return new LessonSummaryResponse(
                            lesson.Slug,
                            lesson.Title,
                            lesson.Summary,
                            lesson.EstimatedMinutes,
                            lesson.Status,
                            lesson.Objectives,
                            row?.CompletedAtUtc is not null,
                            row?.LastViewedAtUtc);
                    })
                    .ToList()))
            .ToList();

        var publishedOrder = lessons
            .Where(entry => entry.Lesson.IsPublished)
            .Select(entry => entry.Lesson.Slug)
            .ToList();

        var lastLessonSlug = progressBySlug.Values
            .OrderByDescending(row => row.LastViewedAtUtc)
            .Select(row => row.LessonSlug)
            .FirstOrDefault();

        var completedCount = publishedOrder.Count(slug => IsCompleted(progressBySlug, slug));
        var continueLessonSlug = ResolveContinueLesson(publishedOrder, progressBySlug, lastLessonSlug);
        var percent = publishedOrder.Count == 0
            ? 0
            : (int)Math.Round(completedCount * 100.0 / publishedOrder.Count, MidpointRounding.AwayFromZero);

        var progress = new LearningProgressSummary(
            completedCount,
            publishedOrder.Count,
            percent,
            lastLessonSlug,
            continueLessonSlug);

        return new CurriculumResponse(
            new CourseResponse(
                document.Course.Slug,
                document.Course.Title,
                document.Course.Description,
                document.Course.Level,
                document.Course.EstimatedMinutes),
            modules,
            progress);
    }

    public async Task<LessonDetailResponse?> GetLessonAsync(
        string slug,
        string locale,
        CancellationToken cancellationToken)
    {
        var userId = RequireUserId();
        var normalized = catalog.ResolveLocale(locale);
        var entry = catalog.FindPublishedLesson(normalized, slug);
        if (entry is null)
        {
            return null;
        }

        var row = await db.LessonProgress
            .AsNoTracking()
            .SingleOrDefaultAsync(progress => progress.UserId == userId && progress.LessonSlug == slug, cancellationToken);

        var lesson = entry.Lesson;
        var sections = lesson.Sections
            .Select(section => new LessonSectionResponse(
                section.Id,
                section.Title,
                section.Blocks
                    .Select(block => new ContentBlockResponse(
                        block.Kind,
                        block.Text,
                        block.Caption,
                        block.Code,
                        block.Language,
                        block.Tone,
                        block.Title,
                        block.Items,
                        block.Headers,
                        block.Rows))
                    .ToList()))
            .ToList();

        var mistakes = lesson.CommonMistakes
            .Select(mistake => new CommonMistakeResponse(mistake.Mistake, mistake.Why, mistake.Fix))
            .ToList();

        var exercises = lesson.Exercises
            .Select(exercise => new ExerciseResponse(
                exercise.Id,
                exercise.Kind,
                exercise.Title,
                exercise.Prompt,
                exercise.Hint,
                exercise.StarterCode,
                exercise.Options?
                    .Select(option => new ExerciseOptionResponse(option.Id, option.Text))
                    .ToList(),
                exercise.Requirements?
                    .Select(requirement => requirement.Label)
                    .ToList(),
                exercise.Templates?
                    .Select(template => new ExerciseTemplateResponse(template.Id, template.Label, template.Code))
                    .ToList()))
            .ToList();

        var progress = row is null
            ? new LessonProgressResponse(false, null, null)
            : new LessonProgressResponse(row.CompletedAtUtc is not null, row.CompletedAtUtc, row.LastViewedAtUtc);

        return new LessonDetailResponse(
            lesson.Slug,
            lesson.Title,
            lesson.Summary,
            lesson.EstimatedMinutes,
            entry.Module.Slug,
            entry.Module.Title,
            lesson.Objectives,
            sections,
            mistakes,
            exercises,
            progress,
            catalog.GetNextPublishedLesson(normalized, slug));
    }

    public async Task<LessonProgressResponse?> MarkViewedAsync(string slug, CancellationToken cancellationToken)
    {
        var userId = RequireUserId();
        if (catalog.FindPublishedLesson("en", slug) is null)
        {
            return null;
        }

        var now = timeProvider.GetUtcNow();
        var row = await db.LessonProgress
            .SingleOrDefaultAsync(progress => progress.UserId == userId && progress.LessonSlug == slug, cancellationToken);

        if (row is null)
        {
            row = new LessonProgress
            {
                UserId = userId,
                LessonSlug = slug,
                LastViewedAtUtc = now,
            };
            db.LessonProgress.Add(row);
        }
        else
        {
            row.LastViewedAtUtc = now;
        }

        await db.SaveChangesAsync(cancellationToken);
        return new LessonProgressResponse(row.CompletedAtUtc is not null, row.CompletedAtUtc, row.LastViewedAtUtc);
    }

    public async Task<LessonProgressResponse?> SetCompletionAsync(
        string slug,
        bool completed,
        CancellationToken cancellationToken)
    {
        var userId = RequireUserId();
        if (catalog.FindPublishedLesson("en", slug) is null)
        {
            return null;
        }

        var now = timeProvider.GetUtcNow();
        var row = await db.LessonProgress
            .SingleOrDefaultAsync(progress => progress.UserId == userId && progress.LessonSlug == slug, cancellationToken);

        if (row is null)
        {
            if (!completed)
            {
                return new LessonProgressResponse(false, null, null);
            }

            row = new LessonProgress
            {
                UserId = userId,
                LessonSlug = slug,
                LastViewedAtUtc = now,
                CompletedAtUtc = now,
            };
            db.LessonProgress.Add(row);
        }
        else if (completed)
        {
            row.CompletedAtUtc ??= now;
            row.LastViewedAtUtc = now;
        }
        else
        {
            row.CompletedAtUtc = null;
        }

        await db.SaveChangesAsync(cancellationToken);
        return new LessonProgressResponse(row.CompletedAtUtc is not null, row.CompletedAtUtc, row.LastViewedAtUtc);
    }

    public Task<ExerciseCheckResponse?> CheckExerciseAsync(
        string slug,
        string exerciseId,
        string answer,
        string locale,
        CancellationToken cancellationToken)
    {
        _ = RequireUserId();
        cancellationToken.ThrowIfCancellationRequested();

        var normalized = catalog.ResolveLocale(locale);
        var entry = catalog.FindPublishedLesson(normalized, slug);
        var exercise = entry?.Lesson.Exercises
            .FirstOrDefault(candidate => string.Equals(candidate.Id, exerciseId, StringComparison.Ordinal));
        if (exercise is null)
        {
            return Task.FromResult<ExerciseCheckResponse?>(null);
        }

        if (string.Equals(exercise.Kind, "single-choice", StringComparison.Ordinal))
        {
            var correct = string.Equals(answer.Trim(), exercise.AnswerKey, StringComparison.OrdinalIgnoreCase);
            return Task.FromResult<ExerciseCheckResponse?>(new ExerciseCheckResponse(
                correct,
                exercise.Kind,
                StaticCheck: false,
                correct ? exercise.CorrectFeedback : exercise.IncorrectFeedback,
                exercise.Explanation,
                []));
        }

        var requirements = exercise.Requirements!
            .Select(requirement => new ExerciseRequirementResult(
                requirement.Id,
                requirement.Label,
                MatchesPattern(answer, requirement.Pattern)))
            .ToList();
        var allSatisfied = requirements.All(requirement => requirement.Satisfied);

        return Task.FromResult<ExerciseCheckResponse?>(new ExerciseCheckResponse(
            allSatisfied,
            exercise.Kind,
            StaticCheck: true,
            allSatisfied ? exercise.CorrectFeedback : exercise.IncorrectFeedback,
            exercise.Explanation,
            requirements));
    }

    private Guid RequireUserId() =>
        userContext.UserId
        ?? throw new InvalidOperationException("An authenticated learner is required.");

    private static bool IsCompleted(IReadOnlyDictionary<string, LessonProgress> progressBySlug, string slug) =>
        progressBySlug.TryGetValue(slug, out var row) && row.CompletedAtUtc is not null;

    private static string? ResolveContinueLesson(
        IReadOnlyList<string> publishedOrder,
        IReadOnlyDictionary<string, LessonProgress> progressBySlug,
        string? lastLessonSlug)
    {
        if (lastLessonSlug is not null && !IsCompleted(progressBySlug, lastLessonSlug))
        {
            return lastLessonSlug;
        }

        if (lastLessonSlug is not null)
        {
            var lastIndex = -1;
            for (var index = 0; index < publishedOrder.Count; index++)
            {
                if (string.Equals(publishedOrder[index], lastLessonSlug, StringComparison.Ordinal))
                {
                    lastIndex = index;
                    break;
                }
            }

            for (var index = lastIndex + 1; index >= 0 && index < publishedOrder.Count; index++)
            {
                if (!IsCompleted(progressBySlug, publishedOrder[index]))
                {
                    return publishedOrder[index];
                }
            }
        }

        return publishedOrder.FirstOrDefault(slug => !IsCompleted(progressBySlug, slug));
    }

    private static bool MatchesPattern(string input, string pattern)
    {
        try
        {
            return Regex.IsMatch(input, pattern, RegexOptions.CultureInvariant, RegexTimeout);
        }
        catch (RegexMatchTimeoutException)
        {
            return false;
        }
    }
}
