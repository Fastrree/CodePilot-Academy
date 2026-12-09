using CodePilot.Identity;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace CodePilot.Api.Tests;

public sealed class EmailSenderTests
{
    [Fact]
    public void DevelopmentEnvironment_UsesDevelopmentSender()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Development");
        _ = app.Services;
        Assert.IsType<DevelopmentEmailSender>(app.Services.GetRequiredService<IEmailSender>());
    }

    [Fact]
    public void ProductionEnvironment_UsesFailSafeSender()
    {
        using var app = TestApp.Create(TestConnectionStrings.Unreachable, "Production");
        _ = app.Services;
        Assert.IsType<UnconfiguredEmailSender>(app.Services.GetRequiredService<IEmailSender>());
    }

    [Fact]
    public async Task DevelopmentSender_LogsMessageBodyForLocalTesting()
    {
        var logger = new CapturingLogger<DevelopmentEmailSender>();
        var sender = new DevelopmentEmailSender(logger);

        await sender.SendAsync(new EmailMessage(
            "learner@example.com", "Confirm", "Link: https://app/verify-email?token=LOCALTOKEN"));

        Assert.Contains(logger.Messages, message => message.Contains("LOCALTOKEN", StringComparison.Ordinal));
    }

    [Fact]
    public async Task UnconfiguredSender_DoesNotLeakTokenOrClaimDelivery()
    {
        var logger = new CapturingLogger<UnconfiguredEmailSender>();
        var sender = new UnconfiguredEmailSender(logger);

        await sender.SendAsync(new EmailMessage(
            "learner@example.com", "Confirm", "Link: https://app/verify-email?token=SECRETTOKEN"));

        Assert.DoesNotContain(logger.Messages, message => message.Contains("SECRETTOKEN", StringComparison.Ordinal));
        Assert.Contains(logger.Messages, message => message.Contains("NOT sent", StringComparison.OrdinalIgnoreCase));
    }

    private sealed class CapturingLogger<T> : ILogger<T>
    {
        public List<string> Messages { get; } = [];

        public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;

        public bool IsEnabled(LogLevel logLevel) => true;

        public void Log<TState>(
            LogLevel logLevel,
            EventId eventId,
            TState state,
            Exception? exception,
            Func<TState, Exception?, string> formatter) =>
            Messages.Add(formatter(state, exception));
    }
}
