using Microsoft.AspNetCore.Identity;

namespace CodePilot.Identity;

/// <summary>
/// Application user for CodePilot Academy. Uses a <see cref="Guid"/> primary key.
/// Base Identity fields (password hash, security stamp, concurrency stamp, etc.)
/// are managed by ASP.NET Core Identity and must never be returned by the API.
/// </summary>
public sealed class ApplicationUser : IdentityUser<Guid>
{
    /// <summary>Display name shown in the UI.</summary>
    public string DisplayName { get; set; } = string.Empty;

    /// <summary>Preferred UI language (BCP-47, e.g. "en", "tr"). Defaults to "en".</summary>
    public string PreferredLanguage { get; set; } = "en";

    public DateTimeOffset CreatedAtUtc { get; set; }

    public DateTimeOffset UpdatedAtUtc { get; set; }

    public DateTimeOffset? LastLoginAtUtc { get; set; }
}
