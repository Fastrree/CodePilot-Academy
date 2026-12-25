using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using CodePilot.Learning;
using Microsoft.AspNetCore.Mvc.Testing;

namespace CodePilot.Api.Tests;

/// <summary>
/// Integration coverage for the learner learning surface: localized content,
/// learner-role authorization, per-user progress persistence and isolation,
/// CSRF-protected mutations, and static exercise checks (no code execution).
/// </summary>
public sealed class LearningTests : IClassFixture<AuthDatabaseFixture>
{
    private const string CurriculumUrl = "/api/v1/learning/curriculum";
    private const string VariablesLessonUrl = "/api/v1/learning/lessons/variables-and-data-types";
    private const string OperatorsLessonUrl = "/api/v1/learning/lessons/operators-and-expressions";

    public LearningTests(AuthDatabaseFixture fixture) => _ = fixture;

    [Fact]
    public async Task Anonymous_LearningEndpoints_Return401()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Development");
        using var client = app.CreateClient();

        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync(CurriculumUrl)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync(VariablesLessonUrl)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.PostAsync(VariablesLessonUrl + "/view", content: null)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.PutAsJsonAsync(VariablesLessonUrl + "/completion", new { completed = true })).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.PostAsJsonAsync(VariablesLessonUrl + "/exercises/choose-decimal-type/check", new { answer = "decimal" })).StatusCode);
    }

    [DatabaseFact]
    public async Task NonLearner_IsForbidden_FromLearningEndpoints()
    {
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        var email = AuthTestClient.NewEmail();
        using var setup = app.CreateClient();
        await AuthTestClient.RegisterAndConfirmAsync(setup, app, email, AuthTestClient.ValidPassword);
        await AuthTestClient.RemoveRoleAsync(app, email, "learner");
        await AuthTestClient.AssignRoleAsync(app, email, "content-editor");
        using var client = app.CreateClient();
        Assert.Equal(HttpStatusCode.OK, (await AuthTestClient.LoginAsync(client, email, AuthTestClient.ValidPassword)).StatusCode);

        Assert.Equal(HttpStatusCode.Forbidden, (await client.GetAsync(CurriculumUrl)).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await client.GetAsync(VariablesLessonUrl)).StatusCode);
    }

    [DatabaseFact]
    public async Task Curriculum_IsLocalized_AndReflectsPublishedAndComingSoonLessons()
    {
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = await CreateLearnerAsync(app, AuthTestClient.NewEmail());

        using var english = await GetJsonAsync(client, CurriculumUrl, "en");
        var enRoot = english.RootElement;
        Assert.Equal("csharp-foundations", enRoot.GetProperty("course").GetProperty("slug").GetString());
        Assert.Equal("C# Foundations", enRoot.GetProperty("course").GetProperty("title").GetString());
        Assert.Equal(2, enRoot.GetProperty("modules").GetArrayLength());

        var enVariables = FindLesson(english, "variables-and-data-types");
        Assert.Equal("Variables and Data Types", enVariables.GetProperty("title").GetString());
        Assert.Equal("published", enVariables.GetProperty("status").GetString());
        Assert.False(enVariables.GetProperty("completed").GetBoolean());
        Assert.Equal(JsonValueKind.Null, enVariables.GetProperty("lastViewedAtUtc").ValueKind);

        var enComingSoon = FindLesson(english, "conditionals");
        Assert.Equal("coming-soon", enComingSoon.GetProperty("status").GetString());

        var progress = enRoot.GetProperty("progress");
        Assert.Equal(0, progress.GetProperty("completedLessons").GetInt32());
        Assert.Equal(2, progress.GetProperty("totalLessons").GetInt32());
        Assert.Equal(0, progress.GetProperty("percentComplete").GetInt32());
        Assert.Equal(JsonValueKind.Null, progress.GetProperty("lastLessonSlug").ValueKind);
        Assert.Equal("variables-and-data-types", progress.GetProperty("continueLessonSlug").GetString());

        using var turkish = await GetJsonAsync(client, CurriculumUrl, "tr");
        Assert.Equal("C# Temelleri", turkish.RootElement.GetProperty("course").GetProperty("title").GetString());
        var trVariables = FindLesson(turkish, "variables-and-data-types");
        Assert.Equal("Değişkenler ve Veri Türleri", trVariables.GetProperty("title").GetString());
        Assert.Equal("Başlangıç", turkish.RootElement.GetProperty("course").GetProperty("level").GetString());
    }

    [DatabaseFact]
    public async Task LessonDetail_ReturnsContentAndExercises_WithoutServerOnlyAnswerData()
    {
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = await CreateLearnerAsync(app, AuthTestClient.NewEmail());

        var response = await client.GetAsync(VariablesLessonUrl);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadAsStringAsync();
        Assert.DoesNotContain("answerKey", body, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("correctFeedback", body, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("incorrectFeedback", body, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("\"pattern\"", body, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("\\bstring", body, StringComparison.Ordinal);

        using var document = JsonDocument.Parse(body);
        var root = document.RootElement;
        Assert.Equal("variables-and-data-types", root.GetProperty("slug").GetString());
        Assert.Equal("Your First C# Programs", root.GetProperty("moduleTitle").GetString());
        Assert.Equal(5, root.GetProperty("objectives").GetArrayLength());
        Assert.Equal(5, root.GetProperty("sections").GetArrayLength());
        Assert.Equal(3, root.GetProperty("commonMistakes").GetArrayLength());
        Assert.Equal(2, root.GetProperty("exercises").GetArrayLength());

        var firstExercise = root.GetProperty("exercises")[0];
        Assert.Equal("single-choice", firstExercise.GetProperty("kind").GetString());
        Assert.Equal(4, firstExercise.GetProperty("options").GetArrayLength());
        var secondExercise = root.GetProperty("exercises")[1];
        Assert.Equal("code", secondExercise.GetProperty("kind").GetString());
        Assert.Equal(4, secondExercise.GetProperty("requirementLabels").GetArrayLength());
        var templates = secondExercise.GetProperty("templates");
        Assert.Equal(3, templates.GetArrayLength());
        Assert.Equal("string-template", templates[0].GetProperty("id").GetString());
        Assert.Equal("String variable template", templates[0].GetProperty("label").GetString());
        Assert.Contains("studentName", templates[0].GetProperty("code").GetString());
        Assert.Equal("operators-and-expressions", root.GetProperty("nextLesson").GetProperty("slug").GetString());

        using var turkish = await GetJsonAsync(client, VariablesLessonUrl, "tr");
        Assert.Equal("Değişkenler ve Veri Türleri", turkish.RootElement.GetProperty("title").GetString());
        Assert.Equal("İlk C# Programlarınız", turkish.RootElement.GetProperty("moduleTitle").GetString());

        var comingSoon = await client.GetAsync("/api/v1/learning/lessons/conditionals");
        Assert.Equal(HttpStatusCode.NotFound, comingSoon.StatusCode);
        var unknown = await client.GetAsync("/api/v1/learning/lessons/does-not-exist");
        Assert.Equal(HttpStatusCode.NotFound, unknown.StatusCode);
    }

    [DatabaseFact]
    public async Task Progress_IsPersistedPerUser_AndOtherLearnersAreIsolated()
    {
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var learnerA = await CreateLearnerAsync(app, AuthTestClient.NewEmail());
        using var learnerB = await CreateLearnerAsync(app, AuthTestClient.NewEmail());

        // Mark viewed without completion.
        using (var viewed = await SendWithCsrfAsync(learnerA, HttpMethod.Post, VariablesLessonUrl + "/view"))
        {
            Assert.Equal(HttpStatusCode.OK, viewed.StatusCode);
            using var body = JsonDocument.Parse(await viewed.Content.ReadAsStringAsync());
            Assert.False(body.RootElement.GetProperty("completed").GetBoolean());
            Assert.Equal(JsonValueKind.String, body.RootElement.GetProperty("lastViewedAtUtc").ValueKind);
        }

        using (var curriculumA = await GetJsonAsync(learnerA, CurriculumUrl, "en"))
        {
            var progressA = curriculumA.RootElement.GetProperty("progress");
            Assert.Equal("variables-and-data-types", progressA.GetProperty("lastLessonSlug").GetString());
            Assert.Equal("variables-and-data-types", progressA.GetProperty("continueLessonSlug").GetString());
        }

        // Learner B must not see learner A's progress.
        using (var curriculumB = await GetJsonAsync(learnerB, CurriculumUrl, "en"))
        {
            var progressB = curriculumB.RootElement.GetProperty("progress");
            Assert.Equal(0, progressB.GetProperty("completedLessons").GetInt32());
            Assert.Equal(0, progressB.GetProperty("percentComplete").GetInt32());
            Assert.Equal(JsonValueKind.Null, progressB.GetProperty("lastLessonSlug").ValueKind);
        }

        // Move to the second lesson, then complete it.
        using (var viewed = await SendWithCsrfAsync(learnerA, HttpMethod.Post, OperatorsLessonUrl + "/view"))
        {
            Assert.Equal(HttpStatusCode.OK, viewed.StatusCode);
        }

        DateTimeOffset firstCompletedAt;
        using (var completed = await SendWithCsrfAsync(
                   learnerA,
                   HttpMethod.Put,
                   OperatorsLessonUrl + "/completion",
                   new { completed = true }))
        {
            Assert.Equal(HttpStatusCode.OK, completed.StatusCode);
            using var body = JsonDocument.Parse(await completed.Content.ReadAsStringAsync());
            Assert.True(body.RootElement.GetProperty("completed").GetBoolean());
            firstCompletedAt = body.RootElement.GetProperty("completedAtUtc").GetDateTimeOffset();
        }

        using (var curriculumA = await GetJsonAsync(learnerA, CurriculumUrl, "en"))
        {
            var progressA = curriculumA.RootElement.GetProperty("progress");
            Assert.Equal(1, progressA.GetProperty("completedLessons").GetInt32());
            Assert.Equal(2, progressA.GetProperty("totalLessons").GetInt32());
            Assert.Equal(50, progressA.GetProperty("percentComplete").GetInt32());
            Assert.Equal("operators-and-expressions", progressA.GetProperty("lastLessonSlug").GetString());
            Assert.Equal("variables-and-data-types", progressA.GetProperty("continueLessonSlug").GetString());
            Assert.True(FindLesson(curriculumA, "operators-and-expressions").GetProperty("completed").GetBoolean());
            Assert.False(FindLesson(curriculumA, "variables-and-data-types").GetProperty("completed").GetBoolean());
        }

        // Completion is idempotent: completing again keeps the original timestamp.
        using (var again = await SendWithCsrfAsync(
                   learnerA,
                   HttpMethod.Put,
                   OperatorsLessonUrl + "/completion",
                   new { completed = true }))
        {
            Assert.Equal(HttpStatusCode.OK, again.StatusCode);
            using var body = JsonDocument.Parse(await again.Content.ReadAsStringAsync());
            var secondCompletedAt = body.RootElement.GetProperty("completedAtUtc").GetDateTimeOffset();
            // PostgreSQL timestamptz has microsecond precision; the idempotent update
            // must not move the timestamp beyond storage rounding.
            Assert.True((secondCompletedAt - firstCompletedAt).Duration() < TimeSpan.FromMilliseconds(1));
        }

        // Complete the first lesson: 100%, nothing left to continue.
        using (var completeFirst = await SendWithCsrfAsync(
                   learnerA,
                   HttpMethod.Put,
                   VariablesLessonUrl + "/completion",
                   new { completed = true }))
        {
            Assert.Equal(HttpStatusCode.OK, completeFirst.StatusCode);
        }

        using (var curriculumA = await GetJsonAsync(learnerA, CurriculumUrl, "en"))
        {
            var progressA = curriculumA.RootElement.GetProperty("progress");
            Assert.Equal(2, progressA.GetProperty("completedLessons").GetInt32());
            Assert.Equal(100, progressA.GetProperty("percentComplete").GetInt32());
            Assert.Equal(JsonValueKind.Null, progressA.GetProperty("continueLessonSlug").ValueKind);
        }

        // Clearing completion updates the percentage again.
        using (var cleared = await SendWithCsrfAsync(
                   learnerA,
                   HttpMethod.Put,
                   VariablesLessonUrl + "/completion",
                   new { completed = false }))
        {
            Assert.Equal(HttpStatusCode.OK, cleared.StatusCode);
            using var body = JsonDocument.Parse(await cleared.Content.ReadAsStringAsync());
            Assert.False(body.RootElement.GetProperty("completed").GetBoolean());
        }

        using (var curriculumA = await GetJsonAsync(learnerA, CurriculumUrl, "en"))
        {
            var progressA = curriculumA.RootElement.GetProperty("progress");
            Assert.Equal(1, progressA.GetProperty("completedLessons").GetInt32());
            Assert.Equal(50, progressA.GetProperty("percentComplete").GetInt32());
            Assert.Equal("variables-and-data-types", progressA.GetProperty("continueLessonSlug").GetString());
        }

        // Learner B remains untouched.
        using (var curriculumB = await GetJsonAsync(learnerB, CurriculumUrl, "en"))
        {
            Assert.Equal(0, curriculumB.RootElement.GetProperty("progress").GetProperty("completedLessons").GetInt32());
        }
    }

    [DatabaseFact]
    public async Task LearningMutations_RequireAntiforgeryToken()
    {
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = await CreateLearnerAsync(app, AuthTestClient.NewEmail());

        Assert.Equal(HttpStatusCode.BadRequest, (await client.PostAsync(VariablesLessonUrl + "/view", content: null)).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await client.PutAsJsonAsync(VariablesLessonUrl + "/completion", new { completed = true })).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await client.PostAsJsonAsync(
            VariablesLessonUrl + "/exercises/choose-decimal-type/check",
            new { answer = "decimal" })).StatusCode);
    }

    [DatabaseFact]
    public async Task Completion_ValidatesRequestBody_AndUnknownLessonReturns404()
    {
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = await CreateLearnerAsync(app, AuthTestClient.NewEmail());

        using (var missing = await SendWithCsrfAsync(client, HttpMethod.Put, VariablesLessonUrl + "/completion", new { }))
        {
            Assert.Equal(HttpStatusCode.BadRequest, missing.StatusCode);
            Assert.Equal("application/problem+json", missing.Content.Headers.ContentType?.MediaType);
        }

        using (var unknown = await SendWithCsrfAsync(client, HttpMethod.Put, "/api/v1/learning/lessons/nope/completion", new { completed = true }))
        {
            Assert.Equal(HttpStatusCode.NotFound, unknown.StatusCode);
        }

        using (var unknownView = await SendWithCsrfAsync(client, HttpMethod.Post, "/api/v1/learning/lessons/nope/view"))
        {
            Assert.Equal(HttpStatusCode.NotFound, unknownView.StatusCode);
        }
    }

    [DatabaseFact]
    public async Task ExerciseChecks_SingleChoiceAndStaticCode()
    {
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        using var client = await CreateLearnerAsync(app, AuthTestClient.NewEmail());

        // Single-choice correct.
        using (var correct = await SendWithCsrfAsync(
                   client,
                   HttpMethod.Post,
                   VariablesLessonUrl + "/exercises/choose-decimal-type/check",
                   new { answer = "decimal" }))
        {
            Assert.Equal(HttpStatusCode.OK, correct.StatusCode);
            using var body = JsonDocument.Parse(await correct.Content.ReadAsStringAsync());
            var root = body.RootElement;
            Assert.True(root.GetProperty("correct").GetBoolean());
            Assert.Equal("single-choice", root.GetProperty("kind").GetString());
            Assert.False(root.GetProperty("staticCheck").GetBoolean());
            Assert.Equal(0, root.GetProperty("requirements").GetArrayLength());
            Assert.False(string.IsNullOrWhiteSpace(root.GetProperty("message").GetString()));
            Assert.False(string.IsNullOrWhiteSpace(root.GetProperty("explanation").GetString()));
        }

        // Single-choice incorrect.
        using (var wrong = await SendWithCsrfAsync(
                   client,
                   HttpMethod.Post,
                   VariablesLessonUrl + "/exercises/choose-decimal-type/check",
                   new { answer = "double" }))
        {
            Assert.Equal(HttpStatusCode.OK, wrong.StatusCode);
            using var body = JsonDocument.Parse(await wrong.Content.ReadAsStringAsync());
            Assert.False(body.RootElement.GetProperty("correct").GetBoolean());
        }

        // Static code check: all requirements satisfied.
        var validCode = """
            string studentName = "Ada";
            int age = 25;
            decimal tuition = 149.90m;
            bool isEnrolled = true;
            """;
        using (var codeCorrect = await SendWithCsrfAsync(
                   client,
                   HttpMethod.Post,
                   VariablesLessonUrl + "/exercises/declare-profile-variables/check",
                   new { answer = validCode }))
        {
            Assert.Equal(HttpStatusCode.OK, codeCorrect.StatusCode);
            using var body = JsonDocument.Parse(await codeCorrect.Content.ReadAsStringAsync());
            var root = body.RootElement;
            Assert.True(root.GetProperty("correct").GetBoolean());
            Assert.True(root.GetProperty("staticCheck").GetBoolean());
            var requirements = root.GetProperty("requirements");
            Assert.Equal(4, requirements.GetArrayLength());
            Assert.All(requirements.EnumerateArray(), item => Assert.True(item.GetProperty("satisfied").GetBoolean()));
        }

        // Static code check: missing the m suffix is reported per requirement.
        var invalidCode = """
            string studentName = "Ada";
            int age = 25;
            decimal tuition = 149.90;
            bool isEnrolled = true;
            """;
        using (var codeWrong = await SendWithCsrfAsync(
                   client,
                   HttpMethod.Post,
                   VariablesLessonUrl + "/exercises/declare-profile-variables/check",
                   new { answer = invalidCode }))
        {
            Assert.Equal(HttpStatusCode.OK, codeWrong.StatusCode);
            using var body = JsonDocument.Parse(await codeWrong.Content.ReadAsStringAsync());
            var root = body.RootElement;
            Assert.False(root.GetProperty("correct").GetBoolean());
            var tuition = root.GetProperty("requirements").EnumerateArray()
                .Single(item => item.GetProperty("id").GetString() == "tuition");
            Assert.False(tuition.GetProperty("satisfied").GetBoolean());
            Assert.False(string.IsNullOrWhiteSpace(tuition.GetProperty("label").GetString()));
        }

        // Localized requirement labels and message in Turkish.
        using (var turkish = await SendWithCsrfLocalizedAsync(
                   client,
                   HttpMethod.Post,
                   VariablesLessonUrl + "/exercises/declare-profile-variables/check",
                   new { answer = invalidCode },
                   "tr"))
        {
            Assert.Equal(HttpStatusCode.OK, turkish.StatusCode);
            using var body = JsonDocument.Parse(await turkish.Content.ReadAsStringAsync());
            var tuition = body.RootElement.GetProperty("requirements").EnumerateArray()
                .Single(item => item.GetProperty("id").GetString() == "tuition");
            Assert.Contains("m son ek", tuition.GetProperty("label").GetString());
        }

        // Validation and unknown exercise.
        using (var empty = await SendWithCsrfAsync(
                   client,
                   HttpMethod.Post,
                   VariablesLessonUrl + "/exercises/choose-decimal-type/check",
                   new { answer = "" }))
        {
            Assert.Equal(HttpStatusCode.BadRequest, empty.StatusCode);
        }

        using (var unknown = await SendWithCsrfAsync(
                   client,
                   HttpMethod.Post,
                   VariablesLessonUrl + "/exercises/does-not-exist/check",
                   new { answer = "decimal" }))
        {
            Assert.Equal(HttpStatusCode.NotFound, unknown.StatusCode);
        }
    }

    [Fact]
    public void CurriculumCatalog_HasMatchingLocales_AndPublishedLessonsAreComplete()
    {
        var catalog = new LearningCatalog();
        var english = catalog.GetLessons("en");
        var turkish = catalog.GetLessons("tr");

        Assert.Equal(english.Select(entry => entry.Lesson.Slug), turkish.Select(entry => entry.Lesson.Slug));
        Assert.Equal(english.Select(entry => entry.Lesson.Status), turkish.Select(entry => entry.Lesson.Status));
        Assert.Equal(2, english.Count(entry => entry.Lesson.IsPublished));
        Assert.Equal(2, english.Count(entry => !entry.Lesson.IsPublished));

        foreach (var entry in english.Where(entry => entry.Lesson.IsPublished))
        {
            Assert.NotEmpty(entry.Lesson.Objectives);
            Assert.NotEmpty(entry.Lesson.Sections);
            Assert.NotEmpty(entry.Lesson.CommonMistakes);
            Assert.NotEmpty(entry.Lesson.Exercises);
            Assert.All(entry.Lesson.Exercises, exercise =>
            {
                Assert.False(string.IsNullOrWhiteSpace(exercise.CorrectFeedback));
                Assert.False(string.IsNullOrWhiteSpace(exercise.IncorrectFeedback));
                Assert.False(string.IsNullOrWhiteSpace(exercise.Explanation));
            });
        }

        // Translations differ from English while keeping the same slugs.
        Assert.NotEqual(
            english.First(entry => entry.Lesson.Slug == "variables-and-data-types").Lesson.Title,
            turkish.First(entry => entry.Lesson.Slug == "variables-and-data-types").Lesson.Title);
    }

    private static async Task<HttpClient> CreateLearnerAsync(WebApplicationFactory<Program> app, string email)
    {
        var client = app.CreateClient();
        await AuthTestClient.RegisterAndConfirmAsync(client, app, email, AuthTestClient.ValidPassword);
        var login = await AuthTestClient.LoginAsync(client, email, AuthTestClient.ValidPassword);
        Assert.Equal(HttpStatusCode.OK, login.StatusCode);
        return client;
    }

    private static async Task<JsonDocument> GetJsonAsync(HttpClient client, string url, string language)
    {
        using var request = new HttpRequestMessage(HttpMethod.Get, url);
        request.Headers.Add("Accept-Language", language);
        using var response = await client.SendAsync(request);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return JsonDocument.Parse(await response.Content.ReadAsStringAsync());
    }

    private static async Task<HttpResponseMessage> SendWithCsrfAsync(
        HttpClient client,
        HttpMethod method,
        string url,
        object? body = null) =>
        await SendWithCsrfLocalizedAsync(client, method, url, body, language: null);

    private static async Task<HttpResponseMessage> SendWithCsrfLocalizedAsync(
        HttpClient client,
        HttpMethod method,
        string url,
        object? body,
        string? language)
    {
        var token = await AuthTestClient.GetAntiforgeryTokenAsync(client);
        using var request = new HttpRequestMessage(method, url);
        if (body is not null)
        {
            request.Content = JsonContent.Create(body);
        }

        if (language is not null)
        {
            request.Headers.Add("Accept-Language", language);
        }

        request.Headers.Add("X-CSRF-TOKEN", token);
        return await client.SendAsync(request);
    }

    private static JsonElement FindLesson(JsonDocument document, string slug)
    {
        foreach (var module in document.RootElement.GetProperty("modules").EnumerateArray())
        {
            foreach (var lesson in module.GetProperty("lessons").EnumerateArray())
            {
                if (string.Equals(lesson.GetProperty("slug").GetString(), slug, StringComparison.Ordinal))
                {
                    return lesson;
                }
            }
        }

        throw new InvalidOperationException($"Lesson '{slug}' was not found in the curriculum response.");
    }
}
