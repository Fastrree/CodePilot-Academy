using CodePilot.Api.Authorization;
using CodePilot.Database;
using CodePilot.Identity;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

namespace CodePilot.Api.Identity;

/// <summary>
/// Composition-root wiring for ASP.NET Core Identity: EF stores, the application
/// cookie (explicitly configured, no HTML redirects for API clients) and
/// antiforgery. Registration lives here (not in Program.cs) because it needs the
/// DbContext type (CodePilot.Database), which the Identity module must not reference.
/// </summary>
internal static class ApiIdentityExtensions
{
    public static IServiceCollection AddApiIdentity(
        this IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        services.AddCodePilotIdentityOptions(options =>
        {
            options.Password.RequiredLength = configuration.GetValue("Auth:Password:RequiredLength", 12);
            options.Lockout.MaxFailedAccessAttempts = configuration.GetValue("Auth:Lockout:MaxFailedAttempts", 5);
            options.Lockout.DefaultLockoutTimeSpan =
                TimeSpan.FromMinutes(configuration.GetValue("Auth:Lockout:Minutes", 15));
        });

        services.AddIdentity<ApplicationUser, IdentityRole<Guid>>()
            .AddEntityFrameworkStores<CodePilotDbContext>()
            .AddDefaultTokenProviders();

        var cookieName = configuration.GetValue("Auth:Cookie:Name", "CodePilot.Auth")!;
        var antiforgeryCookieName = configuration.GetValue("Auth:Antiforgery:CookieName", "CodePilot.Antiforgery")!;
        var sameSite = configuration.GetValue("Auth:Cookie:SameSite", SameSiteMode.Lax);
        var securePolicy = sameSite == SameSiteMode.None
            ? CookieSecurePolicy.Always
            : environment.IsProduction() ? CookieSecurePolicy.Always : CookieSecurePolicy.SameAsRequest;
        var expireHours = configuration.GetValue("Auth:Cookie:ExpireHours", 8);
        var sliding = configuration.GetValue("Auth:Cookie:SlidingExpiration", true);

        services.ConfigureApplicationCookie(options =>
        {
            options.Cookie.Name = cookieName;
            options.Cookie.HttpOnly = true;
            options.Cookie.Path = "/";
            options.Cookie.SameSite = sameSite;
            options.Cookie.SecurePolicy = securePolicy;
            options.ExpireTimeSpan = TimeSpan.FromHours(expireHours);
            options.SlidingExpiration = sliding;

            // API clients must get HTTP status codes, never HTML login redirects.
            options.Events.OnRedirectToLogin = context =>
            {
                context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                return Task.CompletedTask;
            };
            options.Events.OnRedirectToAccessDenied = context =>
            {
                context.Response.StatusCode = StatusCodes.Status403Forbidden;
                return Task.CompletedTask;
            };
        });

        // The antiforgery system throws if SecurePolicy is Always on a non-SSL request,
        // so follow the request scheme (Secure on HTTPS, which production requires).
        var antiforgerySecurePolicy = sameSite == SameSiteMode.None
            ? CookieSecurePolicy.Always
            : CookieSecurePolicy.SameAsRequest;
        services.AddAntiforgery(options =>
        {
            options.HeaderName = "X-CSRF-TOKEN";
            options.Cookie.Name = antiforgeryCookieName;
            options.Cookie.HttpOnly = true;
            options.Cookie.Path = "/";
            options.Cookie.SameSite = sameSite;
            options.Cookie.SecurePolicy = antiforgerySecurePolicy;
        });

        // Email confirmation / password reset token lifespan (data-protection tokens).
        services.Configure<DataProtectionTokenProviderOptions>(options =>
            options.TokenLifespan = TimeSpan.FromSeconds(configuration.GetValue("Auth:Token:LifespanSeconds", 86400)));

        // Revalidate the security stamp on every request so a password reset revokes
        // existing cookies immediately (behaviour is verified by tests; see
        // docs/architecture/authentication.md).
        services.Configure<SecurityStampValidatorOptions>(options =>
            options.ValidationInterval = TimeSpan.Zero);

        // Email sender: Development logs the link (local testing); every other
        // environment fails safe and never claims delivery without a provider.
        if (environment.IsDevelopment())
        {
            services.AddSingleton<IEmailSender, DevelopmentEmailSender>();
        }
        else
        {
            services.AddSingleton<IEmailSender, UnconfiguredEmailSender>();
        }

        // Persist Data Protection keys in the database so authentication cookies and
        // Identity tokens are not invalidated across restarts or multiple instances.
        // A fixed application name keeps keys consistent. (Production requirement; no
        // external key store is required — the existing PostgreSQL database is used.)
        services.AddDataProtection()
            .SetApplicationName("CodePilotAcademy")
            .PersistKeysToDbContext<CodePilotDbContext>();

        // Current-user seam: identity is resolved from the validated ClaimsPrincipal
        // only (never from request data). See CodePilot.Identity.IUserContext.
        services.AddHttpContextAccessor();
        services.AddScoped<IUserContext, HttpUserContext>();

        // Authorization policies plus the deny-by-default fallback policy.
        services.AddCodePilotAuthorization();
        return services;
    }
}
