using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;

namespace CodePilot.Identity;

/// <summary>
/// Identity configuration owned by the Identity module (password/lockout/sign-in
/// policy). The EF stores and the cookie scheme are wired by the composition root
/// (CodePilot.Api), because that requires the DbContext (see ADR-0006).
/// </summary>
public static class IdentityModuleServiceCollectionExtensions
{
    public static IServiceCollection AddCodePilotIdentityOptions(
        this IServiceCollection services,
        Action<IdentityOptions>? configure = null)
    {
        services.Configure<IdentityOptions>(options =>
        {
            // Unique email; strong password policy (passphrases allowed).
            options.User.RequireUniqueEmail = true;
            options.Password.RequiredLength = 12;
            options.Password.RequireDigit = true;
            options.Password.RequireLowercase = true;
            options.Password.RequireUppercase = true;
            options.Password.RequireNonAlphanumeric = false;
            options.Password.RequiredUniqueChars = 4;

            // Lockout (per account) — distinct from per-IP rate limiting.
            options.Lockout.AllowedForNewUsers = true;
            options.Lockout.MaxFailedAccessAttempts = 5;
            options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);

            // Email verification is required for sign-in (M3.5). Accounts created
            // before this policy was enabled are unverified and must verify first.
            options.SignIn.RequireConfirmedEmail = true;
            options.SignIn.RequireConfirmedAccount = false;

            configure?.Invoke(options);
        });

        return services;
    }
}
