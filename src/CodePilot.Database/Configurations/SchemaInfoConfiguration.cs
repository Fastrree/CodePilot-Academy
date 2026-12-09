using CodePilot.Database.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CodePilot.Database.Configurations;

public sealed class SchemaInfoConfiguration : IEntityTypeConfiguration<SchemaInfo>
{
    public void Configure(EntityTypeBuilder<SchemaInfo> builder)
    {
        builder.ToTable("schema_info");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Version).HasMaxLength(64).IsRequired();
        builder.Property(x => x.AppliedAtUtc).IsRequired();
    }
}
