---
description: Değişikliğin kapsamına göre ilgili test paketlerini çalıştırır ve tekrarlanabilir kanıtla (komut + çıktı özeti + sonuç) raporlar. Ürün kaynak kodunu değiştirmez.
agent: qa
---

# Testleri Çalıştır ve Kanıtla

Test hedefi / kapsamı: **$ARGUMENTS**

Hedef boşsa, mevcut değişikliklerden (`git diff`, `git status`) kapsamı çıkar.

## 1. Kapsam belirleme
- Değişikliğin hangi katmanları etkilediğini belirle ve çalıştırılacak paketleri seç:
  - Backend: `dotnet build` + ilgili `dotnet test`.
  - Frontend: lint + type-check + bileşen/ünite testleri.
  - Veritabanı: migration/entegrasyon testleri.
  - AI: ilgili eval seti ve metrik regresyon eşikleri.
- Yalnızca gerekeni değil, etkilenen tüm paketleri kapsa.

## 2. Ortam doğrulama
- Bağımlılıklar ve servisler (DB, execution sandbox vb.) hazır mı?
- Eksikse bunu **engel** olarak raporla; sessizce atlama.

## 3. Çalıştırma
- Testleri deterministik çalıştır. Her komutu ayrı ayrı kaydet.
- Başarısız testlerde tam çıktıyı (assertion, stack trace) sakla.

## 4. Kurallar (zorunlu)
- **Ürün kaynak kodunu değiştirme.** Testleri geçirmek için koda, eşiğe veya teste
  müdahale etme; başarısız testi gizleme ya da skip/xfail ile sessizleştirmeyin.
- Kanıtsız "tüm testler geçti" deme (Evidence rule). Her iddiaya güven seviyesi ekle
  (HIGH/MEDIUM/LOW/UNKNOWN).
- Kırılgan testleri işaretle ve yeniden üretim adımlarını ver.

## 5. Çıktı formatı
1. **Çalıştırılan komutlar** (tam komut satırı).
2. **Sonuçlar:** geçen/kalan sayısı, atlananlar; hata varsa özet çıktı.
3. **Başarısızlık analizi:** kök neden testte mi, kodda mı, ortamda mı?
4. **Flaky işaretleri** ve yeniden üretim adımları.
5. **Genel karar:** `TÜMÜ GEÇTİ` / `BAŞARISIZ` — kapsam ve güven seviyesiyle.
6. **Sonraki adım:** düzeltme ilgili agent'a devredilir (kendin düzeltme).
7. Kanıtı `test-results/**` altına kaydet (uygunsa).
