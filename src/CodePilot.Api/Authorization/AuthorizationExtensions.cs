using Microsoft.Extensions.DependencyInjection;

namespace CodePilot.Api.Authorization;

/// <summary>Central registration for CodePilot's authorization policies.</summary>
public static class AuthorizationExtensions
{
    /// <summary>
    /// Adds the authorization services with CodePilot's policies and the
    /// deny-by-default fallback policy (<see cref="AuthorizationPolicies.Configure"/>).
    /// </summary>
    public static IServiceCollection AddCodePilotAuthorization(this IServiceCollection services)
    {
        services.AddAuthorization(AuthorizationPolicies.Configure);
        return services;
    }
}
