namespace CodePilot.Database.Entities;

/// <summary>
/// Infrastructure metadata about the database schema. This is not product data;
/// it exists so the migration pipeline has a concrete, verifiable table and can
/// record the applied schema version.
/// </summary>
public sealed class SchemaInfo
{
    public int Id { get; set; }

    public string Version { get; set; } = string.Empty;

    public DateTimeOffset AppliedAtUtc { get; set; }
}
