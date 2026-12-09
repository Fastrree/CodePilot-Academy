using System.ComponentModel.DataAnnotations;

namespace CodePilot.Api.Contracts;

/// <summary>Registration request. Only the approved fields are accepted.</summary>
public sealed class RegisterRequest
{
    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    [StringLength(128, MinimumLength = 8)]
    public string Password { get; set; } = string.Empty;

    [Required]
    [StringLength(100, MinimumLength = 1)]
    public string DisplayName { get; set; } = string.Empty;

    /// <summary>Optional preferred language: "en" or "tr" (defaults to "en"). Validated in the handler.</summary>
    public string? PreferredLanguage { get; set; }
}

/// <summary>Login request.</summary>
public sealed class LoginRequest
{
    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    [StringLength(128, MinimumLength = 1)]
    public string Password { get; set; } = string.Empty;

    public bool RememberMe { get; set; }
}

/// <summary>Email confirmation request (anonymous, one-time token).</summary>
public sealed class VerifyEmailRequest
{
    public Guid UserId { get; set; }

    [Required]
    [StringLength(4096, MinimumLength = 1)]
    public string Token { get; set; } = string.Empty;
}

/// <summary>Resend email confirmation request.</summary>
public sealed class ResendVerificationRequest
{
    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;
}

/// <summary>Forgot-password request.</summary>
public sealed class ForgotPasswordRequest
{
    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;
}

/// <summary>Password-reset completion request (anonymous, one-time token).</summary>
public sealed class ResetPasswordRequest
{
    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    [StringLength(4096, MinimumLength = 1)]
    public string Token { get; set; } = string.Empty;

    [Required]
    [StringLength(128, MinimumLength = 8)]
    public string NewPassword { get; set; } = string.Empty;
}

/// <summary>Generic message response (never contains tokens).</summary>
public sealed record MessageResponse(string Message);

/// <summary>Uniform registration acknowledgement (does not reveal account existence).</summary>
public sealed record RegisterResponse(string Message);

/// <summary>Antiforgery request token for the SPA.</summary>
public sealed record AntiforgeryTokenResponse(string Token);

/// <summary>
/// Safe, public profile for the current user. Never includes password hashes,
/// security stamps, concurrency stamps or other Identity fields.
/// </summary>
public sealed record CurrentUserResponse(
    Guid UserId,
    string Email,
    string DisplayName,
    string PreferredLanguage,
    string[] Roles);
