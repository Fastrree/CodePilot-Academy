---
name: database-design
description: Use when modeling or changing the PostgreSQL schema for CodePilot Academy — tables, normalization, EF Core migrations, indexes, query optimization, transactions, auditability, and extensibility (e.g., pgvector). Load for any data-model, migration, or query-performance change.
---

# Database Design — CodePilot Academy

## 1. Amaç
PostgreSQL şemasını; doğru normalizasyon, güçlü veri bütünlüğü, erişim desenine uygun index'ler ve bilinçli transaction sınırlarıyla tasarlamak. EF Core migration'larını explicit ve geri alınabilir tutmak; tenant izolasyonu, auditability ve gelecekte vektör arama (pgvector) genişlemesini baştan destekleyebilecek bir model kurmak.

## 2. Ne zaman kullanılır
- Yeni tablo/kolon/ilişki tasarlarken veya değiştirirken.
- EF Core migration yazarken veya gözden geçirirken.
- Sorgu performansı sorununda (yavaş sorgu, eksik index, N+1).
- Transaction/consistency ve concurrency davranışı gerektiğinde.
- Audit, soft-delete veya tenant izolasyonu eklendiğinde.
- Vector search / pgvector gibi genişleme planlandığında.

## 3. Gerekli girdiler
- Domain modeli ve erişim desenleri (okuma/yazma oranı, sorgu şekilleri).
- PostgreSQL sürümü ve mevcut şema/migration durumu.
- Veri hacmi ve büyüme tahmini.
- Tenant izolasyon modeli ve RLS kararı.
- Kabul kriterleri ve SLO (ör. p95 sorgu süresi).

## 4. Adım adım iş akışı
1. Varlıkları ve ilişkileri çıkar; kardinaliteyi belirle (1:1, 1:N, N:M).
2. Normalize et (hedef 3NF); yalnızca ölçülmüş gereksinimde denormalize et.
3. Anahtar stratejisi seç: `uuid` (sequential/uuidv7 önerilir) veya `bigint`; doğal anahtarı `UNIQUE` constraint yap.
4. Kolon adları ve tipleri: tablo/kolon `snake_case`; para `numeric(18,2)`, tarih `timestamptz`, metin `text`.
5. Constraint ekle: PK, FK, `NOT NULL`, `CHECK`, `UNIQUE`; veri bütünlüğünü DB'de zorla.
6. Tenant izolasyonu: `tenant_id` kolonu + RLS policy + uygulama sorgu filtresi (defense-in-depth).
7. EF Core migration üret (`dotnet ef migrations add ...`); üretilen SQL'i incele.
8. Index'leri erişim desenine göre ekle: FK, filtre kolonları, composite sıralama; over-index'ten kaçın.
9. Transaction sınırını ve concurrency stratejisini belirle (optimistic concurrency, advisory lock).
10. Audit kolonları ve soft-delete stratejisini ekle.
11. `EXPLAIN (ANALYZE, BUFFERS)` ile doğrula; sorgu planını paylaş.

EF Core entity konfigürasyonu:

```csharp
public sealed class LessonConfig : IEntityTypeConfiguration<Lesson>
{
    public void Configure(EntityTypeBuilder<Lesson> b)
    {
        b.ToTable("lessons");
        b.HasKey(x => x.Id);
        b.Property(x => x.Title).HasMaxLength(200).IsRequired();
        b.Property(x => x.Slug).HasMaxLength(160).IsRequired();
        b.HasIndex(x => new { x.TenantId, x.Slug }).IsUnique();
        b.HasIndex(x => new { x.CourseId, x.Order });
        b.Property(x => x.CreatedAt).HasColumnType("timestamptz").HasDefaultValueSql("now()");
    }
}
```

Index (büyük tabloda blocking oluşturmadan):

```sql
CREATE INDEX CONCURRENTLY ix_lessons_tenant_course_order
  ON lessons (tenant_id, course_id, "order");
```

Row-Level Security:

```sql
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON lessons
  USING (tenant_id = current_setting('app.tenant_id')::uuid);
```

Transaction:

```csharp
await using var tx = await db.Database.BeginTransactionAsync(ct);
db.Enrollments.Add(enrollment);
await db.SaveChangesAsync(ct);
await tx.CommitAsync(ct);
```

pgvector genişlemesi:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
ALTER TABLE lesson_chunks ADD COLUMN embedding vector(1536);
CREATE INDEX ON lesson_chunks USING hnsw (embedding vector_cosine_ops);
```

## 5. Proje konvansiyonları
- PostgreSQL; EF Core migration'ları explicit ve sürüm kontrolünde; prod'da `EnsureCreated` yok.
- Adlandırma: tablo/kolon `snake_case`; EF tarafında `ToTable`/`HasColumnName`.
- Para `numeric(18,2)`; tarih `timestamptz`; kimlik `uuid`.
- Her tenant-owned tabloda `tenant_id` + RLS policy.
- Audit kolonları: `created_at`, `created_by`, `updated_at`, `updated_by`; silme `deleted_at` (soft-delete) veya immutable tablo.
- Index erişim desenine göre; FK index'leri unutulmaz; büyük tabloda `CONCURRENTLY`.
- Transaction: çoklu aggregate yazımı tek transaction; uzun transaction'dan kaçınılır.
- Migration geri alınabilir olmalı (`Down`); destructive change iki adımlı (ekle → doldur → kaldır).
- Vector: `pgvector`, sabit ve dokümante edilmiş embedding boyutu (ör. 1536).

## 6. Kalite kontrol listesi
- [ ] İlişkiler ve kardinalite net; FK ve constraint'ler mevcut.
- [ ] Her tenant tablosunda `tenant_id` + RLS policy.
- [ ] Migration `Up`/`Down` tutarlı; üretilen SQL incelendi.
- [ ] Erişim desenine uygun index var; gereksiz index yok.
- [ ] Para `numeric`, tarih `timestamptz`.
- [ ] Audit kolonları ve soft-delete stratejisi mevcut.
- [ ] Transaction sınırı doğru; concurrency ele alındı.
- [ ] `EXPLAIN ANALYZE` ile plan doğrulandı.
- [ ] Migration idempotent script olarak da test edildi.
- [ ] Regression Guard 4 sorusu yanıtlandı.

## 7. Yaygın hatalar
- `float`/`real` ile para tutmak.
- `timestamp` (tz'siz) kullanmak.
- FK index'ini unutup yavaş join/cascade'e yol açmak.
- RLS'i atlayıp yalnızca uygulama filtresine güvenmek.
- Büyük tabloda blocking index oluşturmak (`CONCURRENTLY` yok).
- Uzun süren transaction ile lock süresini şişirmek.
- Destructive migration'ı tek adımda yapmak (veri kaybı).
- Ölçüm olmadan normalizasyonu bozmak (erken denormalizasyon).

## 8. Doğrulama adımları
- `dotnet ef migrations script` çıktısını gözden geçir.
- Test veritabanında migration `Up` ve `Down` çalıştır.
- Temsili veriyle `EXPLAIN (ANALYZE, BUFFERS)`; beklenen Index Scan'i göster.
- RLS'i farklı tenant oturumlarıyla test et (izolasyon kanıtı).
- Concurrency: iki eşzamanlı yazımda conflict davranışını test et.
- Evidence: komut çıktıları ve sorgu planı dosyaları.

## 9. Güvenlik değerlendirmeleri
- Tenant izolasyonu DB seviyesinde RLS ile defense-in-depth; uygulama filtresi tek başına yeterli değildir.
- Least privilege DB rolleri: uygulama rolü yalnızca gereken şema/tablo yetkisine sahip.
- Connection string ve secret'lar source control'de yok; env/Key Vault'tan okunur.
- PII minimizasyonu ve şifreleme (at-rest/column-level); log'larda PII bulunmaz.
- SQL injection: yalnızca parametreli sorgu; kaçınılmaz dinamik SQL'de whitelist.
- pgvector: embedding'lerden kaynak metin sızıntısına dikkat; tablo erişimi yetkiyle sınırlanır.
