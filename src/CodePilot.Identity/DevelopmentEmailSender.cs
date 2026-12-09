using Microsoft.Extensions.Logging;

namespace CodePilot.Identity;

/// <summary>
/// Development-only email sender. It does not deliver email; it logs the message
/// (including the verification/reset link) so it can be used for local testing.
/// This type must only be registered in the Development environment.
/// </summary>
public sealed class DevelopmentEmailSender(ILogger<DevelopmentEmailSender> logger) : IEmailSender
{
    public Task SendAsync(EmailMessage message, CancellationToken cancellationToken = default)
    {
        logger.LogWarning(
            "[DEV EMAIL — NOT SENT] To={To} Subject={Subject} Body={Body}",
            message.To,
            message.Subject,
            message.Body);
        return Task.CompletedTask;
    }
}
