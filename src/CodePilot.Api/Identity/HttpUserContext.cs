using System.Security.Claims;
using CodePilot.Identity;
using Microsoft.AspNetCore.Http;

namespace CodePilot.Api.Identity;

/// <summary>
/// HTTP-bound <see cref="IUserContext"/>. It derives identity **only** from the
/// authenticated <c>ClaimsPrincipal</c> that the cookie authentication handler
/// validated — never from request bodies, query strings, route values, or
/// client-supplied headers. Identity's default claim types are used
/// (<see cref="ClaimTypes.NameIdentifier"/> for the user id and
/// <see cref="ClaimTypes.Role"/> for roles).
/// </summary>
public sealed class HttpUserContext(IHttpContextAccessor httpContextAccessor) : IUserContext
{
    /// <inheritdoc />
    public bool IsAuthenticated => Principal?.Identity?.IsAuthenticated == true;

    /// <inheritdoc />
    public Guid? UserId
    {
        get
        {
            if (!IsAuthenticated)
            {
                return null;
            }

            var value = Principal!.FindFirstValue(ClaimTypes.NameIdentifier);
            return Guid.TryParse(value, out var id) ? id : null;
        }
    }

    /// <inheritdoc />
    public IReadOnlyList<string> Roles =>
        IsAuthenticated
            ? [.. Principal!.FindAll(ClaimTypes.Role)
                .Select(claim => claim.Value)
                .Distinct(StringComparer.Ordinal)]
            : [];

    private ClaimsPrincipal? Principal => httpContextAccessor.HttpContext?.User;
}
