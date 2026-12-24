using CodePilot.Database.Entities;
using CodePilot.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CodePilot.Database.Configurations;

public sealed class LessonProgressConfiguration : IEntityTypeConfiguration<LessonProgress>
{
    public void Configure(EntityTypeBuilder<LessonProgress> builder)
    {
        builder.ToTable("lesson_progress");
        builder.HasKey(progress => new { progress.UserId, progress.LessonSlug });
        builder.Property(progress => progress.LessonSlug).HasMaxLength(100).IsRequired();
        builder.Property(progress => progress.LastViewedAtUtc).IsRequired();
        builder.HasOne<ApplicationUser>()
            .WithMany()
            .HasForeignKey(progress => progress.UserId)
            .OnDelete(DeleteBehavior.Cascade);
        builder.HasIndex(progress => new { progress.UserId, progress.LastViewedAtUtc });
    }
}
