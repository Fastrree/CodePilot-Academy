namespace CodePilot.Api.Contracts;

/// <summary>Non-sensitive API information (no internal details).</summary>
public sealed record InfoResponse(string Service, string ApiVersion, string Message);

/// <summary>Echo response.</summary>
public sealed record EchoResponse(string Message);
