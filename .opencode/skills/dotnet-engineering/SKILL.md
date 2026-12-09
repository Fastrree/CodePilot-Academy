---
name: dotnet-engineering
description: Use when writing or reviewing C#/.NET 10 backend code for CodePilot Academy — ASP.NET Core Web API, EF Core usage, dependency injection, structured logging, error handling, performance and API versioning. Load for any backend C# change.
---

# .NET Engineering — CodePilot Academy

## 1. Amaç
ASP.NET Core / .NET 10 LTS backend kodunu; doğru async/await, güvenli EF Core kullanımı, sağlam DI, yapısal loglama, tek tip hata yönetimi ve sürdürülebilir API versiyonlama ile üretmek. Katman sınırlarına ve SOLID'e sadık kalmak; her backend değişikliğinde performans ve güvenlik varsayımlarını kanıtlamak.

## 2. Ne zaman kullanılır
- Yeni endpoint, servis, repository veya command/query handler eklerken.
- EF Core sorgusu, entity konfigürasyonu veya migration değiştiğinde.
- async/await, exception handling, logging veya validation dokunulduğunda.
- Performans sorunu (yavaş endpoint, N+1, gereksiz allocation/GC) araştırılırken.
- API sözleşmesi veya versiyonlama değiştiğinde.

## 3. Gerekli girdiler
- Hedef davranış ve kabul kriterleri; ilgili endpoint/handler.
- Mevcut `DbContext`, entity modeli ve migration durumu.
- OpenAPI/Swagger beklentisi ve versiyon politikası.
- Hata sözleşmesi (ProblemDetails) ve log şeması (correlation id, alanlar).
- Ortam bilgisi: .NET 10 LTS, nullable enabled, EF Core sürümü, Serilog.

## 4. Adım adım iş akışı
1. Katmanı ve sorumluluğu belirle: iş kuralı `Domain`/`Application`'a, altyapı detayı `Infrastructure`'a, HTTP endişesi `Api`'ye.
2. Sözleşmeyi (request/response DTO) tanımla; entity'yi doğrudan dışa açma.
3. Validation ekle (FluentValidation) — request sınırında, pipeline'a kayıtlı.
4. Handler'ı async yaz; `CancellationToken`'ı uçtan uca geçir.
5. EF Core: okuma için `AsNoTracking`, projeksiyon için `Select`, sayfalama için `Skip/Take`; N+1'den kaçın.
6. Hata yönetimini merkezi middleware + `ProblemDetails` ile yap; domain hatalarını tip bazlı map et.
7. Yapısal log ekle (Serilog/`ILogger`): correlation id, userId, module, latency; PII loglama.
8. DI kaydını doğru yaşam süresiyle yap (`AddScoped`/`AddSingleton`/`AddTransient`).
9. API versiyonla (`Asp.Versioning`); breaking change'de yeni sürüm, eskiyi deprecate et.
10. Testleri yaz/çalıştır ve Evidence topla; Regression Guard 4 sorusunu yanıtla.

Handler örneği:

```csharp
public sealed record GetLessonQuery(Guid LessonId) : IRequest<LessonDto>;

public sealed class GetLessonHandler(
    IAppDbContext db,
    ILogger<GetLessonHandler> logger) : IRequestHandler<GetLessonQuery, LessonDto>
{
    public async Task<LessonDto> Handle(GetLessonQuery request, CancellationToken ct)
    {
        var dto = await db.Lessons
            .AsNoTracking()
            .Where(l => l.Id == request.LessonId && !l.IsDeleted)
            .Select(l => new LessonDto(l.Id, l.Title, l.Slug, l.Order))
            .SingleOrDefaultAsync(ct);

        if (dto is null)
        {
            logger.LogWarning("Lesson {LessonId} not found", request.LessonId);
            throw new NotFoundException(nameof(Lesson), request.LessonId);
        }
        return dto;
    }
}
```

Merkezi hata yönetimi:

```csharp
app.UseExceptionHandler(builder => builder.Run(async context =>
{
    var error = context.Features.Get<IExceptionHandlerFeature>()?.Error;
    var (status, title) = error switch
    {
        NotFoundException   => (StatusCodes.Status404NotFound, "Kaynak bulunamadı"),
        ValidationException => (StatusCodes.Status400BadRequest, "Doğrulama hatası"),
        ForbiddenException  => (StatusCodes.Status403Forbidden, "Yetkisiz"),
        _                   => (StatusCodes.Status500InternalServerError, "Beklenmeyen hata")
    };
    context.Response.StatusCode = status;
    await context.Response.WriteAsJsonAsync(new ProblemDetails
    {
        Status = status,
        Title = title,
        Instance = context.Request.Path,
        Extensions = { ["traceId"] = Activity.Current?.Id }
    });
}));
```

API versiyonlama:

```csharp
builder.Services.AddApiVersioning(o =>
{
    o.DefaultApiVersion = new ApiVersion(1, 0);
    o.AssumeDefaultVersionWhenUnspecified = true;
    o.ReportApiVersions = true;
}).AddApiExplorer(o =>
{
    o.GroupNameFormat = "'v'VVV";
    o.SubstituteApiVersionInUrl = true;
});
```

## 5. Proje konvansiyonları
- .NET 10 LTS, `nullable enable`; uyarılar ciddiye alınır (`TreatWarningsAsErrors` tercih edilir).
- Primary constructor + `record` DTO; `sealed` sınıf varsayılan.
- Async: `async Task`/`ValueTask`; `.Result`/`.Wait()` yasak; kütüphane kodunda `ConfigureAwait(false)`.
- EF Core: okuma `AsNoTracking`, explicit projection/`Include`, `SaveChangesAsync(ct)`; entity konfigürasyonu `IEntityTypeConfiguration<T>`.
- DI: constructor injection; service locator yasak; yaşam süreleri bilinçli seçilir.
- Hata: RFC 9457 `ProblemDetails`; domain istisnaları tip bazlı map edilir; stack trace istemciye sızmaz.
- Logging: Serilog structured; `{Placeholder}` kullan, string interpolation ile loglama yasak; correlation id zorunlu.
- İsimlendirme: kod/identifier İngilizce; kullanıcı mesajı i18n anahtarına gider, literalle yazılmaz.
- API: kaynak odaklı REST; `Asp.Versioning`; breaking change yeni sürüm.
- Secrets: yerel `dotnet user-secrets`, prod Key Vault / env; kaynak koda asla yazılmaz.

## 6. Kalite kontrol listesi
- [ ] Nullable uyarıları yok veya gerekçeli bastırıldı.
- [ ] Tüm I/O `CancellationToken` alıyor ve iletiyor.
- [ ] EF Core sorgusu projeksiyonlu, N+1 yok, okuma `AsNoTracking`.
- [ ] `SaveChangesAsync` transaction sınırı doğru.
- [ ] Hata `ProblemDetails` ile dönüyor; iç detay sızmıyor.
- [ ] Structured log ve correlation id mevcut; PII yok.
- [ ] DI yaşam süresi doğru (Scoped/Singleton uyumu).
- [ ] API versiyonlama kuralına uygun; OpenAPI metadata güncel.
- [ ] Testler yeşil (komut çıktısıyla kanıtlı).
- [ ] Regression Guard 4 sorusu yanıtlandı.

## 7. Yaygın hatalar
- `async void`, `.Result`, `.Wait()` → deadlock ve thread pool starvation.
- `CancellationToken`'ı geçirmemek veya unutmak.
- Entity'yi doğrudan API'ye döndürmek → over-posting/over-fetching ve döngüsel serializasyon.
- `Include` ile tüm grafiği yüklemek (kartezyen patlaması); projection kullanmamak.
- `DbContext`'i `Singleton` yapmak (thread-safety ihlali).
- Log içinde string interpolation; PII (e-posta, token) yazmak.
- İş kuralını controller'a koymak (katman ihlali).
- Breaking change'i aynı API versiyonunda yapmak.

## 8. Doğrulama adımları
- `dotnet build` (0 warning hedefi) ve `dotnet test` çıktısını kanıt olarak ekle.
- Endpoint için `.http` veya integration test çalıştır; status kodu ve gövdeyi göster.
- EF Core için üretilen SQL'i loglayıp N+1/tam tarama olmadığını doğrula.
- OpenAPI şemasının güncel olduğunu kontrol et (`/openapi/v1.json`).
- Evidence kuralı: iddiaları komut/test çıktısıyla destekle.

## 9. Güvenlik değerlendirmeleri
- Girdi doğrulama zorunlu; mass assignment'a karşı DTO kullan.
- Yetkilendirme her endpoint'te açık (`[Authorize]` + policy); varsayılan reddet.
- SQL injection'a karşı parametreli sorgu / EF Core; raw SQL'de daima parametre.
- Secrets server-side; frontend bundle'a ve loglara sızmaz.
- Hata mesajları bilgi sızdırmaz; 500 yanıtında iç istisna detayı yoktur.
- AI/Execution gibi hassas modüller için ek yetki, rate limiting ve audit logu uygulanır.
- Development-AI ile runtime-AI credential'ları ayrı tutulur; runtime kodu geliştirme araçlarına erişemez.
