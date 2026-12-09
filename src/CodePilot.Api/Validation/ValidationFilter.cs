using System.ComponentModel.DataAnnotations;

namespace CodePilot.Api.Validation;

/// <summary>
/// Consistent request validation for endpoints that opt in via
/// <c>.AddEndpointFilter&lt;ValidationFilter&gt;()</c>. Validates DataAnnotations on
/// non-simple arguments and returns an RFC 9457 ValidationProblemDetails response
/// without leaking internal details. Chosen over a validation framework because the
/// current rules are simple; revisit if rules grow complex (see docs/architecture/api.md).
/// </summary>
internal sealed class ValidationFilter : IEndpointFilter
{
    public async ValueTask<object?> InvokeAsync(EndpointFilterInvocationContext context, EndpointFilterDelegate next)
    {
        var errors = new Dictionary<string, List<string>>();

        foreach (var argument in context.Arguments)
        {
            if (argument is null || IsSimple(argument.GetType()))
            {
                continue;
            }

            var results = new List<ValidationResult>();
            if (Validator.TryValidateObject(argument, new ValidationContext(argument), results, validateAllProperties: true))
            {
                continue;
            }

            foreach (var result in results)
            {
                var members = result.MemberNames.Any() ? result.MemberNames : [string.Empty];
                foreach (var member in members)
                {
                    if (!errors.TryGetValue(member, out var messages))
                    {
                        messages = [];
                        errors[member] = messages;
                    }

                    messages.Add(result.ErrorMessage ?? "The value is invalid.");
                }
            }
        }

        if (errors.Count > 0)
        {
            return TypedResults.ValidationProblem(errors.ToDictionary(pair => pair.Key, pair => pair.Value.ToArray()));
        }

        return await next(context);
    }

    private static bool IsSimple(Type type) =>
        type.IsPrimitive || type.IsEnum || type == typeof(string) || type == typeof(decimal)
        || type == typeof(Guid) || type == typeof(DateTime) || type == typeof(DateTimeOffset)
        || type == typeof(DateOnly) || type == typeof(TimeOnly);
}
