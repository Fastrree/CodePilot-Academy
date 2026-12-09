---
description: Bir hedef (dosya/PR/diff/klasör) üzerinde kod incelemesi yapar; doğruluk, bakımdan kolaylık, eksik testler ve güvenlik açısından bulguları önem sırasına göre raporlar. Bulgu önceliklidir, kanıtsız onay vermez.
agent: security
---

# Kod İncelemesi

İnceleme hedefi: **$ARGUMENTS**

Hedef belirtilmemiş veya boşsa, çalışma ağacındaki değişiklikleri (`git diff`,
`git status`) incele ve kapsamı raporun başında açıkça yaz.

## 1. Kapsam ve bağlam
- Hedefteki dosyaları ve ilgili çağrı yerlerini oku.
- Değişikliğin hangi modülü/akışı etkilediğini belirle (modüler monolith).
- İnceleme kapsamı ve kapsam dışını net listele.

## 2. İnceleme boyutları
Bulguları en yüksek etkiden en düşüğe sırala. Her bulguda önem (Kritik/Yüksek/Orta/Düşük),
konum (dosya:satır), kanıt ve önerilen düzeltme ver.

- **Doğruluk:** Mantık hataları, sınır durumları, null/empty, eşzamanlılık, hata yönetimi.
- **Bakımdan kolaylık:** Clean Architecture sınırları, isimlendirme (İngilizce kanonik
  tanımlayıcı), tekrar, karmaşıklık, ölü kod.
- **Testler:** Eksik/eksik kapsanan senaryolar, kırılgan (flaky) testler, kanıt.
- **Güvenlik:** Injection, yetkilendirme (sunucuda mı?), least privilege, IDOR/BOLA/BFLA,
  sır sızıntısı, execution sandbox ve runtime-AI araç yetkilendirmesi.
- **Konvansiyonlar:** EN/TR i18n (hardcoded metin yok), marka merkeziliği, development-AI
  vs runtime-AI ayrımı.

## 3. Kurallar
- Bu inceleme **read-only**dir; hiçbir dosyayı değiştirme.
- Yanlış pozitif raporlama; her bulguyu doğrula.
- "Genel olarak iyi" gibi kanıtsız onay verme; somut bulgu ve kanıt üret (Evidence rule).
- Düzeltmeyi **sen uygulama**; öneri sun ve ilgili agent'a devret.

## 4. Çıktı formatı
1. **Kapsam** (incelenen, incelenmeyen).
2. **Bulgular** (önem sırasına göre; yukarıdaki alanlarla).
3. **Hızlı kazanımlar** (düşük riskli, yüksek değerli düzeltmeler).
4. **Karar:** `ONAY` / `DEĞİŞİKLİK GEREKLİ` — gerekçesiyle. Kritik/Yüksek bulgu varsa
   onay verme.
5. **Sonraki adım** ve devredilecek agent.
