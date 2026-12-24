using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace CodePilot.Learning;

public static class LearningServiceCollectionExtensions
{
    /// <summary>Registers the learning catalog (validated at startup) and application service.</summary>
    public static IServiceCollection AddLearningModule(this IServiceCollection services)
    {
        services.TryAddSingleton(TimeProvider.System);
        services.TryAddSingleton<ILearningCatalog, LearningCatalog>();
        services.AddScoped<LearningService>();
        return services;
    }
}
