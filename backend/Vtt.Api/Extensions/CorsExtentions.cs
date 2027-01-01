namespace Vtt.Api.Extensions;

public static class CorsExtensions
{
    public const string VttPolicyName = "VttClient";

    public static IServiceCollection AddVttCors(this IServiceCollection services, IConfiguration configuration)
    {
        var origins = configuration.GetSection("Cors:AllowedOrigins").Get<string[]>();
        if (origins is null || origins.Length == 0)
        {
            origins = ["http://localhost:4200"];
        }

        services.AddCors(options =>
        {
            options.AddPolicy(VttPolicyName, policy =>
                policy.WithOrigins(origins)
                      .AllowAnyHeader()
                      .AllowAnyMethod()
                      .AllowCredentials());
        });

        return services;
    }
}