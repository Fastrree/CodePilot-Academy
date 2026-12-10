namespace CodePilot.Identity;

/// <summary>
/// The identity of the current request's authenticated user, resolved from the
/// validated <c>ClaimsPrincipal</c> only. This is the single, HTTP-agnostic seam
/// application logic uses to learn "who is calling" — it must never be fed from a
/// request body, query string, route parameter, or client-supplied header.
///
/// The abstraction lives in the Identity module (no ASP.NET Core dependency); the
/// HTTP-bound implementation lives at the composition root (<c>CodePilot.Api</c>).
/// Anonymous requests are represented safely: <see cref="IsAuthenticated"/> is
/// <c>false</c>, <see cref="UserId"/> is <c>null</c>, and <see cref="Roles"/> is empty.
/// </summary>
public interface IUserContext
{
    /// <summary>True when the current request carries a validated authenticated identity.</summary>
    bool IsAuthenticated { get; }

    /// <summary>The authenticated user's id, or <c>null</c> when anonymous / no valid id claim.</summary>
    Guid? UserId { get; }

    /// <summary>The authenticated user's roles (empty when anonymous). Never null.</summary>
    IReadOnlyList<string> Roles { get; }
}
