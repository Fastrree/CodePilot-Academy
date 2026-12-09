---
name: testing-qa
description: Use when writing or reviewing tests for CodePilot Academy — unit, integration, and end-to-end strategy, test doubles, API and authorization tests, sandbox/execution tests, AI-orchestration tool-permission tests, content validation, and regression coverage. Load whenever code changes without tests or before merge.
---

# Testing & QA — CodePilot Academy

## 1. Amaç
Kanıta dayalı, güvenilir ve deterministik test katmanları kurmak: saf mantık için unit, gerçek bağımlılıklarla integration (PostgreSQL + HTTP), kritik kullanıcı akışları için E2E. Özellikle güvenlik açısından kritik davranışları — yetkilendirme, tenant izolasyonu, execution sandbox ve AI tool izinleri — test etmek ve her bug fix için regresyon testi zorunlu kılmak.

## 2. Ne zaman kullanılır
- Yeni özellik veya hata düzeltmesi yazılırken (tercihen test-first).
- API sözleşmesi, authz veya tenant davranışı değiştiğinde.
- Execution sandbox veya AI tool orkestrasyonu değiştiğinde.
- Bir bug raporu geldiğinde (regresyon testi zorunlu).
- Merge öncesi kapsam ve güvenilirlik kontrolünde.

## 3. Gerekli girdiler
- Kabul kriterleri ve beklenen davranış.
- Etkilenen katmanlar ve arayüzler.
- Test altyapısı: xUnit, `WebApplicationFactory`, Testcontainers, Vitest, Playwright.
- Test verisi/fixture stratejisi (anonim, deterministik).
- CI ortamı ve çalıştırma komutları.

## 4. Adım adım iş akışı
1. Test seviyesini seç: saf mantık → unit; DB/HTTP → integration; kritik kullanıcı akışı → E2E.
2. Arrange-Act-Assert ile tek amaçlı, okunabilir test yaz.
3. Test double seç: dış bağımlılık için stub/fake; aşırı `mock` doğrulamasından kaçın.
4. Integration: gerçek PostgreSQL (Testcontainers) + `WebApplicationFactory` ile uçtan uca endpoint.
5. API testleri: status kodu, gövde şeması, validation hatası, `ProblemDetails`.
6. Authz testleri: anonim/yanlış rol/yanlış tenant → 401/403/404; doğru sahip → 200.
7. Sandbox testleri: çalıştırma, timeout, bellek limiti, kapalı ağ, doğru çıktı, escape engeli.
8. AI orkestrasyon: tool izin matrisi (izinli/izinli değil), prompt-injection senaryosu, yanıt doğrulama.
9. Content validation: i18n anahtarları, öğrenme içeriği şeması, eksik çeviri kontrolü.
10. Regression: bug için önce kırılan testi yaz, düzelt, yeşile getir.
11. Kapsamı ölç, flaky testi işaretle ve Evidence ekle.

xUnit unit test:

```csharp
[Fact]
public async Task Handle_ReturnsNotFound_WhenLessonMissing()
{
    var db = new FakeAppDbContext(); // boş
    var handler = new GetLessonHandler(db, NullLogger<GetLessonHandler>.Instance);

    await Assert.ThrowsAsync<NotFoundException>(
        () => handler.Handle(new GetLessonQuery(Guid.NewGuid()), CancellationToken.None));
}
```

Integration test:

```csharp
public sealed class LessonsEndpointsTests(WebAppFactory factory)
    : IClassFixture<WebAppFactory>
{
    [Fact]
    public async Task Get_Returns401_WhenAnonymous()
    {
        var client = factory.CreateClient();
        var res = await client.GetAsync("/api/v1/lessons/1");
        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }
}
```

Authz/tenant matrisi:

```csharp
[Theory]
[InlineData("anon", HttpStatusCode.Unauthorized)]
[InlineData("other-tenant", HttpStatusCode.NotFound)]
[InlineData("owner", HttpStatusCode.OK)]
public async Task GetLesson_EnforcesTenantAndAuth(string actor, HttpStatusCode expected)
{
    // actor'e göre token/tenant ayarla, endpoint'i çağır, durum kodunu doğrula
}
```

Playwright E2E:

```ts
test('learner solves first exercise', async ({ page }) => {
  await page.goto('/login');
  // seeded kullanıcı ile giriş
  await page.getByRole('link', { name: /lessons/i }).click();
  await expect(page.getByRole('heading', { name: /variables/i })).toBeVisible();
});
```

## 5. Proje konvansiyonları
- Testing pyramid: çok unit, orta integration, az ama kritik E2E.
- Integration'da gerçek Postgres (Testcontainers); InMemory provider yerine gerçekçi DB.
- Her bug fix için regresyon testi zorunlu.
- Test adı davranışı anlatır (`Method_State_Expectation`).
- Deterministik test: sabit zaman/seed; flaky testler engellenir.
- Authz ve tenant izolasyonu her kritik endpoint için test edilir.
- Sandbox testleri izole ve kaynak-sınırlı CI ortamında çalışır.
- i18n/content validation testleri içerikle birlikte güncellenir.
- CI'da testler zorunlu; kırmızı test ile merge yapılmaz.

## 6. Kalite kontrol listesi
- [ ] Yeni/değişen davranış için test var.
- [ ] Bug fix için regresyon testi var ve önce kırıldı.
- [ ] Authz/tenant testleri (401/403/404/200) mevcut.
- [ ] Integration testleri gerçek PostgreSQL ile.
- [ ] Sandbox limit/timeout/izolasyon testleri mevcut.
- [ ] AI tool-permission ve prompt-injection testleri mevcut.
- [ ] i18n eksik çeviri ve content şema kontrolü.
- [ ] Testler deterministik, flaky değil.
- [ ] Komut çıktısıyla test geçişi kanıtlandı.
- [ ] Regression Guard 4 sorusu yanıtlandı.

## 7. Yaygın hatalar
- Testi implementasyona göre yazmak (davranış yerine iç detayı test etmek).
- InMemory EF provider ile gerçek DB farklarını gizlemek.
- Sadece happy path test etmek; hata/edge durumlarını atlamak.
- Yetki testlerini atlamak (kritik güvenlik açığı riski).
- Flaky/zaman bağımlı testler (`Thread.Sleep`, tarihe bağımlılık).
- Aşırı mock ile entegrasyonu hiç test etmemek.
- Sandbox testlerinde gerçek kaynak tüketmek veya ağ erişimi bırakmak.
- Prompt-injection senaryosunu test etmemek.

## 8. Doğrulama adımları
- `dotnet test` çıktısı (geçen/kalan sayısı) eklenir.
- `npm run test` ve `npx playwright test` çıktısı eklenir.
- Coverage raporu (satır/dal) ve hedef eşiği gösterilir.
- Flaky kontrolü: art arda en az N çalıştırma yapılır.
- Sandbox testlerinde izolasyon ve limitlerin kanıtı sunulur.
- Evidence kuralı: komut/test çıktısı olmadan "geçti" denmez.

## 9. Güvenlik değerlendirmeleri
- Authz ve tenant izolasyonu testleri güvenlik regresyonunun birincil kalkanıdır; eksikse merge etme.
- Sandbox testleri escape denemelerini (ağ, FS, süreç) içerir ve fail-safe davranışı doğrular.
- AI tool-permission testleri least privilege'i doğrular; yetkisiz tool çağrısı reddedilmelidir.
- Prompt-injection testleri zararlı girdinin tool/aksiyona dönüşmediğini kanıtlar.
- Test verisi gerçek PII içermez; anonimleştirilmiş fixture kullanılır.
- Test secret'ları CI secret'ıdır; repoya yazılmaz.
