using System.Security.Claims;
using CodePilot.Api.Identity;
using Microsoft.AspNetCore.Http;

namespace CodePilot.Api.Tests;

/// <summary>
/// Unit tests for <see cref="HttpUserContext"/>: identity is derived only from the
/// validated <c>ClaimsPrincipal</c>, and anonymous / invalid input is handled safely.
/// </summary>
public sealed class UserContextTests
{
    [Fact]
    public void Anonymous_IsSafeAndEmpty()
    {
        var context = Create(new ClaimsPrincipal(new ClaimsIdentity()));

        Assert.False(context.IsAuthenticated);
        Assert.Null(context.UserId);
        Assert.Empty(context.Roles);
    }

    [Fact]
    public void NoHttpContext_IsTreatedAsAnonymous()
    {
        var context = new HttpUserContext(new StubHttpContextAccessor(null));

        Assert.False(context.IsAuthenticated);
        Assert.Null(context.UserId);
        Assert.Empty(context.Roles);
    }

    [Fact]
    public void Authenticated_ExposesUserIdAndDistinctRoles()
    {
        var userId = Guid.NewGuid();
        var identity = new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier, userId.ToString())], "TestAuth");
        identity.AddClaim(new Claim(ClaimTypes.Role, "learner"));
        identity.AddClaim(new Claim(ClaimTypes.Role, "content-editor"));
        identity.AddClaim(new Claim(ClaimTypes.Role, "learner")); // duplicate

        var context = Create(new ClaimsPrincipal(identity));

        Assert.True(context.IsAuthenticated);
        Assert.Equal(userId, context.UserId);
        Assert.Equal(["learner", "content-editor"], context.Roles);
    }

    [Fact]
    public void InvalidUserIdClaim_DoesNotThrow_AndYieldsNoUserId()
    {
        var identity = new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier, "not-a-guid")], "TestAuth");

        var context = Create(new ClaimsPrincipal(identity));

        Assert.True(context.IsAuthenticated);
        Assert.Null(context.UserId);
    }

    private static HttpUserContext Create(ClaimsPrincipal principal) =>
        new(new StubHttpContextAccessor(new DefaultHttpContext { User = principal }));

    private sealed class StubHttpContextAccessor(HttpContext? httpContext) : IHttpContextAccessor
    {
        public HttpContext? HttpContext { get; set; } = httpContext;
    }
}
