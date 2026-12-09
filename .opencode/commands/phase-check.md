---
description: Mevcut işi bir faz kapısına (phase gate) göre değerlendirir; giriş/çıkış kriterlerini, gerekli kanıtı denetler ve PASS/CONDITIONAL/FAIL kararı verir.
agent: architect
---

# Faz Kapısı Denetimi (Phase Gate Check)

Değerlendirilecek faz / kapsam: **$ARGUMENTS**

Önce ilgili kanonik kaynakları oku:
- `docs/engineering/PHASE-GATES.md` (kapı tanımları ve kriterler)
- `docs/engineering/QUALITY-GATES.md` (kalite eşikleri)
- `docs/engineering/REGRESSION-GUARD.md` (tamamlama kapısı)
- `PROJECT_STATUS.md`, `ROADMAP.md` (güncel durum)

## 1. Giriş kriterleri (Entry)
- Bu fazın başlaması için gereken ön koşullar sağlandı mı?
- Önceki fazın çıkış kanıtı mevcut mu? Liste ve durum belirt.

## 2. Çıkış kriterleri (Exit)
Her kriteri tek tek denetle ve **kanıt** iste:
- Fonksiyonel gereksinimler karşılandı mı? (kanıt: test çıktısı, ölçüm)
- Build/test/lint sonuçları ne? (komut + çıktı)
- Güvenlik: execution sandbox, yetkilendirme, sır yönetimi kontrolleri kanıtlı mı?
- Regression Guard uygulandı mı? (etkilenen eski davranış + kanıt)
- Dokümanlar aynı değişiklikte güncellendi mi? (PROJECT_STATUS, ROADMAP, ADR, checklist)

## 3. Kanıt kuralı
- Kanıtsız hiçbir kriteri "karşılandı" sayma (Evidence rule).
- Her kriterin yanına durum koy: `KARŞILANDI` / `KISMİ` / `EKSİK` ve güven seviyesi
  (HIGH/MEDIUM/LOW/UNKNOWN) + kanıt linki/konumu.

## 4. Karar
Kapı sonucunu net ver:
- **PASS:** Tüm zorunlu kriterler kanıtla karşılandı.
- **CONDITIONAL:** Kritik olmayan eksikler var; listele, sahibini ve kapanış koşulunu belirt.
- **FAIL:** Zorunlu bir kriter eksik/kanıtsız; gerekçeyi ve engelleri yaz.

## 5. Çıktı formatı
1. **Kapsam ve kaynaklar.**
2. **Kriter tablosu:** kriter | durum | kanıt | güven.
3. **Karar:** PASS / CONDITIONAL / FAIL (gerekçeli).
4. **Engeller / eksikler.**
5. **Sonraki adım.**
