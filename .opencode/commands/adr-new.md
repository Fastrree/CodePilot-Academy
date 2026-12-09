---
description: docs/engineering/adr/TEMPLATE.md şablonundan yeni bir ADR (Architecture Decision Record) oluşturur. Karar başlığı $ARGUMENTS ile verilir; ürün kodu implement etmez.
agent: architect
---

# Yeni ADR Oluştur

ADR konusu / karar başlığı: **$ARGUMENTS**

## 1. Şablonu hazırla
1. `docs/engineering/adr/TEMPLATE.md` dosyasını oku.
2. Şablon yoksa standart ADR yapısını kullan: Başlık, Durum, Bağlam, Karar,
   Alternatifler, Sonuçlar (Olumlu/Olumsuz), Etkilenen Bileşenler, Geri Dönüş.
3. Mevcut ADR dosyalarını listele (`docs/engineering/adr/ADR-*.md`) ve **sonraki
   sıra numarasını** belirle (örn. `ADR-0007`). Numarayı asla yeniden kullanma.

## 2. İçeriği doldur
- **Durum:** `Proposed` (kullanıcı onayı gelene kadar).
- **Bağlam:** Karar gerektiren sorunu ve kısıtları yaz.
- **Karar:** Seçilen yaklaşımı net ve gerekçeli yaz.
- **Alternatifler:** En az iki alternatif ve neden reddedildiği (trade-off).
- **Sonuçlar:** Olumlu/olumsuz etkiler; kalite niteliklerine (performans, güvenlik,
  bakımdan kolaylık) etki.
- **Etkilenen bileşenler:** Modüller, API sözleşmeleri, DB şeması, yetki, AI bağlamı,
  execution sandbox.
- **Geri dönüş (rollback):** Kararın geri alınma yolu.

## 3. Kurallar
- ADR **immutable**dır: var olan bir ADR'yi değiştirme. Karar değişikliği gerekirse
  eski ADR'nin durumunu `Superseded by ADR-XXXX` yap ve **yeni** ADR oluştur.
- Yalnızca `docs/**` ve `*.md` altına yaz; ürün kodu (`src/**`) oluşturma/değiştirme.
- Kanıtsız iddia kurma; bilinmeyenler için `UNKNOWN`/`LOW` güven işaretle.
- Çelişki durumunda `docs/` (İngilizce kanonik) esas alınır.

## 4. Çıktı
- Dosya: `docs/engineering/adr/ADR-XXXX-<slug>.md` (şablon başlıkları dolu).
- Kısa özet: verilen karar, gerekçe, etkilenen bileşenler.
- `docs/README.md` indeksini gerekiyorsa aynı değişiklikte güncelle.
- Öneri durumu: `Proposed` (onay için kullanıcıya sunulur).
