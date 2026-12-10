# Identity Schema (ASP.NET Core Identity)

**Last updated:** 2026-12-10
**Related:** ADR-0001 (modular monolith), ADR-0007 (database/migrations),
`docs/architecture/overview.md`

CodePilot Academy uses **ASP.NET Core Identity** with **Guid** primary keys. The
Identity tables live in the **same PostgreSQL database** and the **same
`CodePilotDbContext`** (`CodePilot.Database`) — there is no second DbContext.

## Tables

| Table | Purpose |
|---|---|
| `AspNetUsers` | users (`ApplicationUser`) |
| `AspNetRoles` | roles (`IdentityRole<Guid>`) |
| `AspNetUserRoles` | user ↔ role assignments |
| `AspNetUserClaims` | per-user claims |
| `AspNetRoleClaims` | per-role claims |
| `AspNetUserLogins` | external logins |
| `AspNetUserTokens` | identity tokens |
| `schema_info` | infrastructure metadata (pre-existing, Milestone 2) |
| `__EFMigrationsHistory` | EF Core migration history |

`ApplicationUser` adds: `DisplayName` (max 100), `PreferredLanguage` (max 10,
default `en`), `CreatedAtUtc`, `UpdatedAtUtc`, `LastLoginAtUtc`.

## Roles

The approved roles are **seeded deterministically and idempotently** by the
migration (no user accounts are seeded):

- `learner`
- `content-editor`
- `administrator`

These role names are the input to the central authorization policies
(`AuthenticatedUser`, `LearnerAccess`, `ContentEditorAccess`, `AdministratorAccess`);
see [`authorization.md`](authorization.md) and ADR-0010. New accounts get `learner`
only; roles are never set from the client.

## Migrations

- `InitialCreate` — `schema_info` (Milestone 2).
- `AddIdentitySchema` — Identity tables + role seed (Milestone 3 / M3.2).

Apply migrations as a **controlled step** (never at application startup):

```powershell
dotnet tool restore
$env:ConnectionStrings__CodePilot = "Host=localhost;Port=5432;Database=codepilot;Username=codepilot;Password=<your .env password>"
dotnet ef database update --project src/CodePilot.Database
```

`dotnet ef database update` applies every pending migration. CI verifies there is
no model/migration drift with `dotnet ef migrations has-pending-model-changes`.

## Security

- Passwords are hashed by Identity; they are never stored or logged in plaintext.
- Password hashes, security stamps and concurrency stamps are **never** returned by
  the API.
- No default user or administrator account is seeded. The first administrator is
  created by a controlled, one-time operation with environment-provided
  credentials in a later step.
