using CodePilot.Database;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace CodePilot.Api.Tests;

public sealed class DataProtectionTests : IClassFixture<AuthDatabaseFixture>
{
    public DataProtectionTests(AuthDatabaseFixture fixture) => _ = fixture;

    [DatabaseFact]
    public async Task Keys_ArePersistedToTheDatabase()
    {
        using var app = TestApp.Create(TestConnectionStrings.Database!, "Development");
        var protector = app.Services.GetRequiredService<IDataProtectionProvider>().CreateProtector("test");
        _ = protector.Protect("payload");

        await using var db = TestDatabase.CreateContext();
        Assert.True(await db.DataProtectionKeys.AnyAsync());
    }

    [DatabaseFact]
    public void ProtectedPayload_IsReadable_AcrossApplicationInstances()
    {
        using var app1 = TestApp.Create(TestConnectionStrings.Database!, "Development");
        var protector1 = app1.Services.GetRequiredService<IDataProtectionProvider>().CreateProtector("test");
        var ciphertext = protector1.Protect("hello-across-instances");

        // A second instance (simulating a restart/another node) reads the persisted key ring.
        using var app2 = TestApp.Create(TestConnectionStrings.Database!, "Development");
        var protector2 = app2.Services.GetRequiredService<IDataProtectionProvider>().CreateProtector("test");

        Assert.Equal("hello-across-instances", protector2.Unprotect(ciphertext));
    }
}
