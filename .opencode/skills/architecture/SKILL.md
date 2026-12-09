---
name: architecture
description: Use when making or reviewing architecture decisions for the CodePilot Academy modular monolith — module boundaries, Clean Architecture layer rules, trade-off evaluation, ADRs, and deciding between refactoring and architectural change. Load before adding a module, crossing layer boundaries, or introducing a new cross-cutting concern.
---

# Architecture — CodePilot Academy

## 1. Amaç
CodePilot Academy'nin modüler monolit yapısını, Clean Architecture katman sınırlarını ve modül sözleşmelerini korumak; kararları gerekçe, alternatif ve sonuçlarıyla (trade-off) belgelemek. Mimariyi "doğru" olmaktan çok **evrilebilir ve geri alınabilir** tutmak; erken soyutlama (premature abstraction) yerine kanıta dayalı, küçük ve tersine çevrilebilir kararlar üretmek. Bu skill, bir kararın etkisini ölçmeyi ve eski davranışın korunduğunu kanıtlamayı zorunlu kılar (Regression Guard + Evidence).

## 2. Ne zaman kullanılır
- Yeni bir modül veya bounded context eklerken.
- Modüller arası çağrı, event veya paylaşılan sözleşme (contract) değiştiğinde.
- Katmanlar arası bağımlılık yönü tartışma konusu olduğunda (ör. `Application → Infrastructure` ters bağımlılığı).
- "Refactor mü, yeniden tasarım mı?" sorusu ortaya çıktığında.
- Performans/ölçek, güvenlik veya uyumluluk nedeniyle yapısal değişiklik gerektiğinde.
- Bir teknoloji seçimi (mesajlaşma, vector store, cache, gateway) yapılacağında.

## 3. Gerekli girdiler
- Değişimin hedeflediği iş gereksinimi ve kabul kriterleri.
- Etkilenen modüllerin listesi ve mevcut bağımlılık grafiği.
- İlgili ADR'ler (`docs/engineering/adr/`) ve mevcut modül sözleşmeleri.
- Ölçümler: yanıt süresi (p50/p95), sorgu sayısı, bellek, hata oranı, ekip hızı (varsa).
- Kısıtlar: .NET 10 LTS, PostgreSQL, Docker, bilingual (EN/TR), sandbox izolasyonu.
- İstenen kalite nitelikleri (availability, consistency, latency, cost) ve öncelik sıraları.

## 4. Adım adım iş akışı
1. Problemi ve zorlanma noktasını tek cümleyle yaz; çözülmeye çalışılan gerçek kısıtı belirle.
2. Mevcut mimariyi ve bağımlılık yönlerini oku; hangi modülün hangi modüle bağımlı olduğunu çıkar.
3. En az iki alternatif üret (ör. senkron servis çağrısı vs. in-process domain event vs. transactional outbox).
4. Her alternatif için trade-off tablosu doldur: karmaşıklık, coupling, test edilebilirlik, performans, güvenlik, geri alınabilirlik.
5. Kararı ver ve geri alma planını yaz (feature flag/kill-switch, veri göçü, rollback adımları).
6. Bir ADR oluştur: bağlam, karar, alternatifler, sonuçlar, durum (proposed/accepted/superseded).
7. Modül sözleşmelerini (public interface/DTO) güncelle; iç tipleri dışarı sızdırma.
8. Küçük, tek amaçlı bir dilimle uygula; katman sınırını ihlal eden her bağımlılığı derleme/mimari testle yakala.
9. Baseline vs. after ölçümü al ve kararı gözden geçir; gerekirse ADR'yi supersede et.

Katman bağımlılık yönü (içe doğru):

```
Api ─────────────▶ Application ─────────────▶ Domain
Infrastructure ───▶ Application (port'ları uygular; Domain tiplerini kullanır)
Domain ───────────▶ (hiçbir katmana bağımlı değildir)
```

Modüller arası iletişim önceliği:

```
in-process interface  →  domain event  →  transactional outbox  →  harici broker
(kucuk, senkron)         (ayni process)    (guvenilir teslim)       (yalnizca gerekince)
```

## 5. Proje konvansiyonları
- Modüler monolit: modül = sınırlı bağlam (bounded context); modül içi yüksek kohezyon, modüller arası düşük bağlaşım.
- Katmanlar: `Domain`, `Application`, `Infrastructure`, `Api`. Bağımlılık yönü içe doğru; `Domain` hiçbir şeye bağımlı değildir.
- Altyapı detayları (EF Core, HTTP client, Redis) `Application` port'larının (`I...Repository`, `I...Gateway`) arkasında saklanır.
- Paylaşılan çekirdek (`SharedKernel`) yalnızca primitive ve value object barındırır; iş kuralı içermez.
- Kod ve identifier İngilizce; kullanıcı metni i18n (EN kanonik + TR). Sözleşmeler dilden bağımsızdır.
- SOLID: modül sözleşmeleri arayüz tabanlı; DI ile enjekte edilir; somut implementasyona bağımlılık yoktur.
- ADR dosya adı: `docs/engineering/adr/ADR-NNNN-kisa-baslik.md`; zorunlu alanlar: Bağlam, Karar, Alternatifler, Sonuçlar, Doğrulama, Gözden geçirme. Kabul edilen ADR değiştirilmez; yeni ADR yazılır, eskisi "Yerine ADR-NNNN" işaretlenir.
- Development-AI ve runtime-AI ayrımı mimari bir sınırdır: geliştirme araçları ve credential'ları runtime imajına/konfigürasyonuna sızmaz.

## 6. Kalite kontrol listesi
- [ ] Karar bir ADR ile belgelenmiş ve durumu (`proposed`/`accepted`) işaretli.
- [ ] Bağımlılık yönü içe doğru; `Domain` dış katmanlara bağımlı değil.
- [ ] Modüller arası yeni bağımlılık yok veya yalnızca sözleşme (DTO/arayüz) üzerinden.
- [ ] Alternatifler ve trade-off'lar kayıtlı; "neden bu" sorusu yanıtlı.
- [ ] Geri alma / kill-switch planı tanımlı.
- [ ] Karar küçük dilimlerle uygulanabilir ve geri alınabilir.
- [ ] Regression Guard: etkilenen mevcut davranış ve en kolay kırılma noktası yazılı.
- [ ] Ölçüm planı net (baseline + hedef metrik).

## 7. Yaygın hatalar
- Erken soyutlama: tek kullanım için arayüz/jenerik katman eklemek.
- `Domain` içine EF Core veya HTTP bağımlılığı sızdırmak.
- Modüller arası doğrudan veritabanı erişimi (paylaşılan tablo) ile gizli coupling oluşturmak.
- Henüz ihtiyaç yokken dağıtık sistem karmaşıklığı (broker, saga, CQRS bus) getirmek.
- "Refactor" adı altında mimariyi tek PR'da değiştirmek; geri alınamaz devasa değişiklik.
- Kararları ADR'siz alıp sözlü geçmişe bırakmak.
- Kanıtsız performans iddiaları ("daha hızlı oldu") — ölçüm yok.

## 8. Doğrulama adımları
- Derleme ve katman bağımlılık/mimari testleriyle (ör. `NetArchTest.Rules`) yönü doğrula.
- Yeni modül sözleşmesi için en az bir tüketici (consumer) göster ve çalıştır.
- Baseline ve sonrası metrikleri komut çıktısıyla belgele (`dotnet test`, yük testi, `EXPLAIN ANALYZE`).
- ADR bağlantısını PR açıklamasına ekle.
- Evidence kuralı: "çalışıyor/geçti" iddiası yalnızca dosya, test veya komut çıktısıyla desteklenir.
- Regression Guard 4 soruyu (a–d) yanıtla ve eski davranışın korunduğunu göster.

## 9. Güvenlik değerlendirmeleri
- Modül sınırları aynı zamanda güven sınırıdır: `Execution` (sandbox) modülü en yüksek riskli sınırdır; AI Tutor ile Execution arasında ayrıcalıklı doğrudan kanal kurulmaz.
- Development-AI ile runtime-AI ayrımı mimari düzeyde korunur: geliştirme credential'ları, MCP araçları ve build sırları runtime'a girmez.
- Cross-cutting kararlar (logging, auth, tracing) least privilege ve veri minimizasyonu gözetmeli; tenant izolasyonu mimari düzeyde (RLS + sorgu filtresi) garanti altına alınır.
- Dış entegrasyonlar için egress kontrolü ve imzalı istekler değerlendirilir.
