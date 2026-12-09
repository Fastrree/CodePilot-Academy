using CodePilot.Identity;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CodePilot.Database.Configurations;

/// <summary>
/// Deterministic, idempotent seed of the approved roles (no user accounts).
/// Fixed ids keep the seed stable; migrations apply it exactly once.
/// </summary>
public sealed class IdentityRoleConfiguration : IEntityTypeConfiguration<IdentityRole<Guid>>
{
    private static readonly Guid LearnerId = Guid.Parse("11111111-1111-1111-1111-111111111111");
    private static readonly Guid ContentEditorId = Guid.Parse("22222222-2222-2222-2222-222222222222");
    private static readonly Guid AdministratorId = Guid.Parse("33333333-3333-3333-3333-333333333333");

    public void Configure(EntityTypeBuilder<IdentityRole<Guid>> builder)
    {
        builder.HasData(
            new IdentityRole<Guid>
            {
                Id = LearnerId,
                Name = RoleNames.Learner,
                NormalizedName = RoleNames.Learner.ToUpperInvariant(),
                ConcurrencyStamp = LearnerId.ToString(),
            },
            new IdentityRole<Guid>
            {
                Id = ContentEditorId,
                Name = RoleNames.ContentEditor,
                NormalizedName = RoleNames.ContentEditor.ToUpperInvariant(),
                ConcurrencyStamp = ContentEditorId.ToString(),
            },
            new IdentityRole<Guid>
            {
                Id = AdministratorId,
                Name = RoleNames.Administrator,
                NormalizedName = RoleNames.Administrator.ToUpperInvariant(),
                ConcurrencyStamp = AdministratorId.ToString(),
            });
    }
}
