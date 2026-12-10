using System.Security.Claims;
using CodePilot.Api.Authorization;
using CodePilot.Api.Contracts;
using CodePilot.Api.Localization;
using CodePilot.Api.RateLimiting;
using CodePilot.Api.Validation;
using CodePilot.Identity;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Localization;

namespace CodePilot.Api.Endpoints;

internal static class AuthEndpoints
{
    /// <summary>
    /// Cookie-authenticated Identity endpoints.
    ///
    /// Public: registration, login (CSRF-protected), antiforgery bootstrap.
    /// Required: /me and logout (CSRF-protected).
    /// Anonymous token-capability endpoints (no antiforgery, rate-limited): verify-email,
    /// resend-verification, forgot-password, reset-password — they carry an explicit
    /// one-time token and do not rely on ambient cookie authority (see
    /// docs/architecture/authentication.md).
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
            .WithSummary("Registers an unverified learner account (uniform response).")
            .AddEndpointFilter<ValidationFilter>()
            .RequireRateLimiting(RateLimitingExtensions.RegisterPolicy)
            .AllowAnonymous()
            .Produces<RegisterResponse>(StatusCodes.Status202Accepted)
            .ProducesValidationProblem();

        group.MapPost("/login", LoginAsync)
            .WithName("Login")
            .WithSummary("Signs in with email and password; requires a confirmed email.")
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
            .RequireAuthorization(AuthorizationPolicies.AuthenticatedUser)
            .Produces(StatusCodes.Status204NoContent)
            .ProducesProblem(StatusCodes.Status400BadRequest)
            .ProducesProblem(StatusCodes.Status401Unauthorized);

        group.MapGet("/me", MeAsync)
            .WithName("GetCurrentUser")
            .WithSummary("Returns the safe profile of the authenticated user.")
            .RequireAuthorization(AuthorizationPolicies.AuthenticatedUser)
            .Produces<CurrentUserResponse>()
            .ProducesProblem(StatusCodes.Status401Unauthorized);

        group.MapPost("/verify-email", VerifyEmailAsync)
            .WithName("VerifyEmail")
            .WithSummary("Confirms an email address with a one-time token.")
            .AddEndpointFilter<ValidationFilter>()
            .RequireRateLimiting(RateLimitingExtensions.VerifyPolicy)
            .AllowAnonymous()
            .Produces<MessageResponse>()
            .ProducesProblem(StatusCodes.Status400BadRequest)
            .ProducesValidationProblem();

        group.MapPost("/resend-verification", ResendVerificationAsync)
            .WithName("ResendVerification")
            .WithSummary("Resends the email confirmation (uniform response).")
            .AddEndpointFilter<ValidationFilter>()
            .RequireRateLimiting(RateLimitingExtensions.ResendPolicy)
            .AllowAnonymous()
            .Produces<MessageResponse>(StatusCodes.Status202Accepted)
            .ProducesValidationProblem();

        group.MapPost("/forgot-password", ForgotPasswordAsync)
            .WithName("ForgotPassword")
            .WithSummary("Requests a password reset (uniform response).")
            .AddEndpointFilter<ValidationFilter>()
            .RequireRateLimiting(RateLimitingExtensions.ForgotPolicy)
            .AllowAnonymous()
            .Produces<MessageResponse>(StatusCodes.Status202Accepted)
            .ProducesValidationProblem();

        group.MapPost("/reset-password", ResetPasswordAsync)
            .WithName("ResetPassword")
            .WithSummary("Completes a password reset with a one-time token.")
            .AddEndpointFilter<ValidationFilter>()
            .RequireRateLimiting(RateLimitingExtensions.ResetPolicy)
            .AllowAnonymous()
            .Produces<MessageResponse>()
            .ProducesProblem(StatusCodes.Status400BadRequest)
            .ProducesValidationProblem();

        return app;
    }

    private static IResult AntiforgeryToken(HttpContext httpContext, IAntiforgery antiforgery)
    {
        var tokens = antiforgery.GetAndStoreTokens(httpContext);
        return TypedResults.Ok(new AntiforgeryTokenResponse(tokens.RequestToken!));
    }

    private static async Task<IResult> RegisterAsync(
        RegisterRequest request,
        UserManager<ApplicationUser> userManager,
        IEmailSender emailSender,
        IConfiguration configuration,
        IStringLocalizer<SharedResource> localizer)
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
            await SendVerificationEmailAsync(userManager, emailSender, configuration, user);
            return Accepted(localizer["ConfirmationSent"].Value);
        }

        // Duplicates are reported identically to success to avoid account enumeration.
        if (result.Errors.All(error => error.Code is "DuplicateUserName" or "DuplicateEmail"))
        {
            return Accepted(localizer["ConfirmationSent"].Value);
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

        // Uniform failure for: wrong password, unknown account, lockout, unconfirmed email.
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

    private static async Task<IResult> VerifyEmailAsync(
        VerifyEmailRequest request,
        UserManager<ApplicationUser> userManager,
        IStringLocalizer<SharedResource> localizer)
    {
        if (request.UserId == Guid.Empty)
        {
            return InvalidToken(localizer);
        }

        var user = await userManager.FindByIdAsync(request.UserId.ToString());
        if (user is null)
        {
            return InvalidToken(localizer);
        }

        var result = await userManager.ConfirmEmailAsync(user, request.Token);
        if (!result.Succeeded)
        {
            return InvalidToken(localizer);
        }

        return TypedResults.Ok(new MessageResponse(localizer["EmailConfirmed"].Value));
    }

    private static async Task<IResult> ResendVerificationAsync(
        ResendVerificationRequest request,
        UserManager<ApplicationUser> userManager,
        IEmailSender emailSender,
        IConfiguration configuration,
        IStringLocalizer<SharedResource> localizer)
    {
        var user = await userManager.FindByEmailAsync(request.Email.Trim());
        if (user is not null && !user.EmailConfirmed)
        {
            await SendVerificationEmailAsync(userManager, emailSender, configuration, user);
        }

        // Uniform response regardless of account existence or confirmation state.
        return Accepted(localizer["ConfirmationSent"].Value);
    }

    private static async Task<IResult> ForgotPasswordAsync(
        ForgotPasswordRequest request,
        UserManager<ApplicationUser> userManager,
        IEmailSender emailSender,
        IConfiguration configuration,
        IStringLocalizer<SharedResource> localizer)
    {
        var user = await userManager.FindByEmailAsync(request.Email.Trim());
        if (user is not null)
        {
            await SendPasswordResetEmailAsync(userManager, emailSender, configuration, user);
        }

        // Uniform response regardless of account existence.
        return Accepted(localizer["PasswordResetSent"].Value);
    }

    private static async Task<IResult> ResetPasswordAsync(
        ResetPasswordRequest request,
        UserManager<ApplicationUser> userManager,
        IStringLocalizer<SharedResource> localizer)
    {
        var user = await userManager.FindByEmailAsync(request.Email.Trim());
        if (user is null)
        {
            return InvalidToken(localizer);
        }

        var result = await userManager.ResetPasswordAsync(user, request.Token, request.NewPassword);
        if (result.Succeeded)
        {
            // Ensure the security stamp changed so existing cookies are invalidated
            // (verified immediately because SecurityStampValidatorOptions interval is zero).
            await userManager.UpdateSecurityStampAsync(user);
            return TypedResults.Ok(new MessageResponse(localizer["PasswordReset"].Value));
        }

        if (result.Errors.Any(error => error.Code.StartsWith("Password", StringComparison.Ordinal)))
        {
            var errors = result.Errors
                .Where(error => error.Code.StartsWith("Password", StringComparison.Ordinal))
                .GroupBy(_ => "Password")
                .ToDictionary(group => group.Key, group => group.Select(error => error.Description).Distinct().ToArray());
            return TypedResults.ValidationProblem(errors);
        }

        return InvalidToken(localizer);
    }

    private static async Task SendVerificationEmailAsync(
        UserManager<ApplicationUser> userManager,
        IEmailSender emailSender,
        IConfiguration configuration,
        ApplicationUser user)
    {
        var token = await userManager.GenerateEmailConfirmationTokenAsync(user);
        var link = BuildLink(configuration, "/verify-email", user.Id.ToString(), token);
        await emailSender.SendAsync(new EmailMessage(
            user.Email ?? string.Empty,
            "Confirm your CodePilot Academy email",
            $"Confirm your email address by opening this link:\n{link}\n\n" +
            "If you did not create an account, you can ignore this message."));
    }

    private static async Task SendPasswordResetEmailAsync(
        UserManager<ApplicationUser> userManager,
        IEmailSender emailSender,
        IConfiguration configuration,
        ApplicationUser user)
    {
        var token = await userManager.GeneratePasswordResetTokenAsync(user);
        var email = user.Email ?? string.Empty;
        var link = BuildLink(configuration, "/reset-password", email, token);
        await emailSender.SendAsync(new EmailMessage(
            email,
            "Reset your CodePilot Academy password",
            $"Reset your password by opening this link:\n{link}\n\n" +
            "If you did not request this, you can ignore this message."));
    }

    private static string BuildLink(IConfiguration configuration, string path, string identifier, string token)
    {
        var baseUrl = configuration.GetValue("App:FrontendBaseUrl", "http://localhost:5173")!.TrimEnd('/');
        var queryKey = path == "/verify-email" ? "userId" : "email";
        return $"{baseUrl}{path}?{queryKey}={Uri.EscapeDataString(identifier)}&token={Uri.EscapeDataString(token)}";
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

    private static IResult Accepted(string message) =>
        TypedResults.Accepted((string?)null, new MessageResponse(message));

    private static IResult InvalidToken(IStringLocalizer<SharedResource> localizer) =>
        Problem(StatusCodes.Status400BadRequest, localizer["InvalidOrExpiredToken"].Value);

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
