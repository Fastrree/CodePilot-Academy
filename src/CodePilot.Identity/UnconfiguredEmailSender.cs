using Microsoft.Extensions.Logging;

namespace CodePilot.Identity;

/// <summary>
/// Fail-safe sender used when no email provider is configured (for example in
/// production before an approved provider is integrated). It does not send, does
/// not log the message body or tokens, and never claims the message was delivered.
/// </summary>
public sealed class UnconfiguredEmailSender(ILogger<UnconfiguredEmailSender> logger) : IEmailSender
{
    public Task SendAsync(EmailMessage message, CancellationToken cancellationToken = default)
    {
        logger.LogWarning(
            "Email delivery is not configured; the message was NOT sent. " +
            "An approved email provider must be integrated to enable delivery.");
        return Task.CompletedTask;
    }
}
