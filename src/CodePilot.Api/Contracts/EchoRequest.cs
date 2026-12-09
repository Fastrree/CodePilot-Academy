using System.ComponentModel.DataAnnotations;

namespace CodePilot.Api.Contracts;

/// <summary>Request for the echo endpoint; demonstrates request validation.</summary>
public sealed class EchoRequest
{
    [Required]
    [StringLength(100, MinimumLength = 1)]
    public string Name { get; set; } = string.Empty;

    [Range(1, 10)]
    public int Repeat { get; set; } = 1;
}
