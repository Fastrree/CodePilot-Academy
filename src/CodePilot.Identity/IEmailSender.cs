namespace CodePilot.Identity;

/// <summary>An email to be delivered (contains no credentials beyond a one-time link).</summary>
public sealed record EmailMessage(string To, string Subject, string Body);

/// <summary>
/// Small email-sending abstraction. Implementations decide delivery and logging.
/// Tokens must never be logged outside the Development-only sender, and the
/// production implementation never claims delivery when none occurred.
/// </summary>
public interface IEmailSender
{
    Task SendAsync(EmailMessage message, CancellationToken cancellationToken = default);
}
