using System.Security.Claims;
using CodePilot.Api.Contracts;
using CodePilot.Api.Middleware;
using CodePilot.Api.RateLimiting;
using CodePilot.Api.Validation;
using CodePilot.Identity;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace CodePilot.Api.Endpoints;

internal static class AuthEndpoints
{
    /// <summary>
    /// Cookie-authenticated Identity endpoints. Public: antiforgery bootstrap and
    /// registration. Login is public but CSRF-protected. /me and logout require an
    /// authenticated session. No JWT/refresh, password reset, email verification,
    /// MFA or OAuth (later milestones).
    /// </summary>
    public static IEndpointRouteBuilder MapAuthEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/v1/auth").WithTags("auth");

        group.MapGet("/antiforgery/token", AntiforgeryToken)
            .WithName("GetAntiforgeryToken")
            .WithSummary("Issues an antiforgery token; sets the antiforgery cookie.")
            .AllowAnonymous()
            .Produces<AntiforgeryTokenResponse>();

        group.MapPost("/register", RegisterAsync)
            .WithName("Register")
            .WithSummary("Registers a learner account (uniform response; no account enumeration).")
            .AddEndpointFilter<ValidationFilter>()
            .RequireRateLimiting(RateLimitingExtensions.RegisterPolicy)
            .AllowAnonymous()
            .Produces<RegisterResponse>(StatusCodes.Status202Accepted)
            .ProducesValidationProblem();

        group.MapPost("/login", LoginAsync)
            .WithName("Login")
            .WithSummary("Signs in with email and password; sets the authentication cookie.")
            .AddEndpointFilter<AntiforgeryValidationFilter>()
            .AddEndpointFilter<ValidationFilter>()
            .RequireRateLimiting(RateLimitingExtensions.LoginPolicy)
            .AllowAnonymous()
            .Produces<CurrentUserResponse>()
            .ProducesProblem(StatusCodes.Status400BadRequest)
            .ProducesProblem(StatusCodes.Status401Unauthorized)
            .ProducesValidationProblem();

        group.MapPost("/logout", LogoutAsync)
            .WithName("Logout")
            .WithSummary("Signs out and clears the authentication cookie.")
            .AddEndpointFilter<AntiforgeryValidationFilter>()
            .RequireAuthorization()
            .Produces(StatusCodes.Status204NoContent)
            .ProducesProblem(StatusCodes.Status400BadRequest)
            .ProducesProblem(StatusCodes.Status401Unauthorized);

        group.MapGet("/me", MeAsync)
            .WithName("GetCurrentUser")
            .WithSummary("Returns the safe profile of the authenticated user.")
            .RequireAuthorization()
            .Produces<CurrentUserResponse>()
            .ProducesProblem(StatusCodes.Status401Unauthorized);

        return app;
    }

    private static IResult AntiforgeryToken(HttpContext httpContext, IAntiforgery antiforgery)
    {
        var tokens = antiforgery.GetAndStoreTokens(httpContext);
        return TypedResults.Ok(new AntiforgeryTokenResponse(tokens.RequestToken!));
    }

    private static async Task<IResult> RegisterAsync(RegisterRequest request, UserManager<ApplicationUser> userManager)
    {
        var email = request.Email.Trim();
        var requestedLanguage = request.PreferredLanguage?.Trim().ToLowerInvariant();
        if (requestedLanguage is not null and not ("en" or "tr"))
        {
            return TypedResults.ValidationProblem(new Dictionary<string, string[]>
            {
                ["PreferredLanguage"] = ["Preferred language must be 'en' or 'tr'."],
            });
        }

        var language = requestedLanguage ?? "en";
        var now = DateTimeOffset.UtcNow;

        var user = new ApplicationUser
        {
            UserName = email,
            Email = email,
            DisplayName = request.DisplayName.Trim(),
            PreferredLanguage = language,
            CreatedAtUtc = now,
            UpdatedAtUtc = now,
        };

        var result = await userManager.CreateAsync(user, request.Password);

        if (result.Succeeded)
        {
            await userManager.AddToRoleAsync(user, RoleNames.Learner);
            return Accepted();
        }

        // Duplicates are reported identically to success to avoid account enumeration.
        if (result.Errors.All(error => error.Code is "DuplicateUserName" or "DuplicateEmail"))
        {
            return Accepted();
        }

        // Locally-verifiable problems (password policy, invalid format) are safe to report.
        var errors = result.Errors
            .GroupBy(error => error.Code.StartsWith("Password", StringComparison.Ordinal) ? "Password" : "User")
            .ToDictionary(
                group => group.Key,
                group => group.Select(error => error.Description).Distinct().ToArray());

        return TypedResults.ValidationProblem(errors);
    }

    private static async Task<IResult> LoginAsync(
        LoginRequest request,
        SignInManager<ApplicationUser> signInManager,
        UserManager<ApplicationUser> userManager)
    {
        var email = request.Email.Trim();
        var result = await signInManager.PasswordSignInAsync(
            email, request.Password, request.RememberMe, lockoutOnFailure: true);

        // Uniform failure for: wrong password, unknown account, lockout, not allowed.
        if (!result.Succeeded)
        {
            return Problem(StatusCodes.Status401Unauthorized, "Invalid email or password.");
        }

        var user = await userManager.FindByEmailAsync(email);
        if (user is null)
        {
            return Problem(StatusCodes.Status401Unauthorized, "Invalid email or password.");
        }

        user.LastLoginAtUtc = DateTimeOffset.UtcNow;
        await userManager.UpdateAsync(user);

        return TypedResults.Ok(await ToCurrentUserAsync(user, userManager));
    }

    private static async Task<IResult> LogoutAsync(SignInManager<ApplicationUser> signInManager)
    {
        await signInManager.SignOutAsync();
        return TypedResults.NoContent();
    }

    private static async Task<IResult> MeAsync(ClaimsPrincipal principal, UserManager<ApplicationUser> userManager)
    {
        var user = await userManager.GetUserAsync(principal);
        if (user is null)
        {
            return Problem(StatusCodes.Status401Unauthorized, "Not authenticated.");
        }

        return TypedResults.Ok(await ToCurrentUserAsync(user, userManager));
    }

    private static async Task<CurrentUserResponse> ToCurrentUserAsync(ApplicationUser user, UserManager<ApplicationUser> userManager)
    {
        var roles = await userManager.GetRolesAsync(user);
        return new CurrentUserResponse(
            user.Id,
            user.Email ?? string.Empty,
            user.DisplayName,
            user.PreferredLanguage,
            [.. roles]);
    }

    private static IResult Accepted() =>
        TypedResults.Accepted((string?)null, new RegisterResponse(
            "If the address is valid, your account will be ready to use."));

    private static IResult Problem(int statusCode, string title)
    {
        var problem = new ProblemDetails
        {
            Status = statusCode,
            Title = title,
            Type = "https://datatracker.ietf.org/doc/html/rfc9457",
        };
        return TypedResults.Problem(problem);
    }
}
