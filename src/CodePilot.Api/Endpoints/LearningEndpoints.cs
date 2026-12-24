using System.Globalization;
using CodePilot.Api.Authorization;
using CodePilot.Api.Contracts;
using CodePilot.Api.Localization;
using CodePilot.Api.Validation;
using CodePilot.Learning;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Localization;

namespace CodePilot.Api.Endpoints;

internal static class LearningEndpoints
{
    /// <summary>
    /// Learner-only learning surface. Every endpoint derives the user from the
    /// validated cookie identity (never from request data) and requires the
    /// <c>learner</c> role via the central policy. Mutations are CSRF-protected.
    /// </summary>
    public static IEndpointRouteBuilder MapLearningEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/v1/learning")
            .WithTags("learning")
            .RequireAuthorization(AuthorizationPolicies.LearnerAccess);

        group.MapGet("/curriculum", GetCurriculumAsync)
            .WithName("GetLearningCurriculum")
            .WithSummary("Returns the localized curriculum with the current learner's progress.")
            .Produces<CurriculumResponse>()
            .ProducesProblem(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status403Forbidden);

        group.MapGet("/lessons/{slug}", GetLessonAsync)
            .WithName("GetLearningLesson")
            .WithSummary("Returns one published lesson with its content and exercises.")
            .Produces<LessonDetailResponse>()
            .ProducesProblem(StatusCodes.Status404NotFound)
            .ProducesProblem(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status403Forbidden);

        group.MapPost("/lessons/{slug}/view", MarkViewedAsync)
            .WithName("MarkLearningLessonViewed")
            .WithSummary("Records the lesson as the learner's most recently viewed lesson.")
            .AddEndpointFilter<AntiforgeryValidationFilter>()
            .Produces<LessonProgressResponse>()
            .ProducesProblem(StatusCodes.Status400BadRequest)
            .ProducesProblem(StatusCodes.Status404NotFound)
            .ProducesProblem(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status403Forbidden);

        group.MapPut("/lessons/{slug}/completion", SetCompletionAsync)
            .WithName("SetLearningLessonCompletion")
            .WithSummary("Marks a published lesson as completed or clears its completion.")
            .AddEndpointFilter<AntiforgeryValidationFilter>()
            .AddEndpointFilter<ValidationFilter>()
            .Produces<LessonProgressResponse>()
            .ProducesProblem(StatusCodes.Status400BadRequest)
            .ProducesProblem(StatusCodes.Status404NotFound)
            .ProducesProblem(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status403Forbidden);

        group.MapPost("/lessons/{slug}/exercises/{exerciseId}/check", CheckExerciseAsync)
            .WithName("CheckLearningExercise")
            .WithSummary("Checks an exercise answer statically (code is not executed).")
            .AddEndpointFilter<AntiforgeryValidationFilter>()
            .AddEndpointFilter<ValidationFilter>()
            .Produces<ExerciseCheckResponse>()
            .ProducesProblem(StatusCodes.Status400BadRequest)
            .ProducesProblem(StatusCodes.Status404NotFound)
            .ProducesProblem(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status403Forbidden);

        return app;
    }

    private static async Task<IResult> GetCurriculumAsync(
        LearningService learning,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(await learning.GetCurriculumAsync(CurrentLocale(), cancellationToken));

    private static async Task<IResult> GetLessonAsync(
        string slug,
        LearningService learning,
        IStringLocalizer<SharedResource> localizer,
        CancellationToken cancellationToken)
    {
        var lesson = await learning.GetLessonAsync(slug, CurrentLocale(), cancellationToken);
        return lesson is null
            ? NotFound(localizer["LessonNotFound"].Value)
            : TypedResults.Ok(lesson);
    }

    private static async Task<IResult> MarkViewedAsync(
        string slug,
        LearningService learning,
        IStringLocalizer<SharedResource> localizer,
        CancellationToken cancellationToken)
    {
        var progress = await learning.MarkViewedAsync(slug, cancellationToken);
        return progress is null
            ? NotFound(localizer["LessonNotFound"].Value)
            : TypedResults.Ok(progress);
    }

    private static async Task<IResult> SetCompletionAsync(
        string slug,
        SetLessonCompletionRequest request,
        LearningService learning,
        IStringLocalizer<SharedResource> localizer,
        CancellationToken cancellationToken)
    {
        if (request.Completed is not { } completed)
        {
            return TypedResults.ValidationProblem(new Dictionary<string, string[]>
            {
                ["Completed"] = ["The Completed field is required."],
            });
        }

        var progress = await learning.SetCompletionAsync(slug, completed, cancellationToken);
        return progress is null
            ? NotFound(localizer["LessonNotFound"].Value)
            : TypedResults.Ok(progress);
    }

    private static async Task<IResult> CheckExerciseAsync(
        string slug,
        string exerciseId,
        CheckExerciseRequest request,
        LearningService learning,
        IStringLocalizer<SharedResource> localizer,
        CancellationToken cancellationToken)
    {
        var result = await learning.CheckExerciseAsync(
            slug,
            exerciseId,
            request.Answer,
            CurrentLocale(),
            cancellationToken);
        return result is null
            ? NotFound(localizer["ExerciseNotFound"].Value)
            : TypedResults.Ok(result);
    }

    private static string CurrentLocale() =>
        CultureInfo.CurrentUICulture.TwoLetterISOLanguageName;

    private static IResult NotFound(string title) =>
        TypedResults.Problem(new ProblemDetails
        {
            Status = StatusCodes.Status404NotFound,
            Title = title,
            Type = "https://datatracker.ietf.org/doc/html/rfc9457",
        });
}
