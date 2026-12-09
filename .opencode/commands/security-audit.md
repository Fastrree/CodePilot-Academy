---
description: Belirtilen hedef üzerinde READ-ONLY güvenlik denetimi yapar; bulguları önem derecesi, etki ve kanıtla raporlar. Hiçbir dosyayı değiştirmez.
agent: security
---

# Güvenlik Denetimi (Read-Only)

Denetim hedefi: **$ARGUMENTS**

Hedef boşsa, ürünün en güvenlik-kritik yüzeylerini önceliklendir: güvenli C# kod
çalıştırma sandbox'ı, kimlik/yetkilendirme, AI runtime araç yetkilendirmesi ve sır
yönetimi.

## 0. Zorunlu sınır
- Bu denetim **tamamen read-only**dir: hiçbir dosyayı düzenleme, hiçbir yazma/silme
  komutu çalıştırma.
- Sömürü (exploit) üretme/çalıştırma; yalnızca zararsız kanıtla sınırlı kal.
- Yanlış pozitif raporlama; her bulguyu doğrula.

## 1. Tehdit yüzeyi
- Giriş noktaları, güven sınırları, kimlik ve yetki akışlarını çıkar.
- Kimlik doğrulama/yetkilendirme sunucuda mı uygulanıyor?
- Least privilege sağlanıyor mu; çapraz kullanıcı/tenant veri erişimi mümkün mü?

## 2. Kontrol listesi
- **Injection:** SQL/komut/şablon; güvenilmez girdi işleme.
- **Erişim kontrolü:** IDOR / BOLA / BFLA; rol sınırları (öğrenci → editör → yönetici).
- **Execution sandbox:** izolasyon, kaynak limitleri, timeout, ağ erişimi, temizlik,
  Docker soketi/ayrıcalık sızıntısı.
- **AI runtime:** prompt-injection direnci, bağlam güvenliği, araç yetkilendirmesi,
  development-AI vs runtime-AI sır ayrımı.
- **Sırlar:** hardcoded kimlik bilgileri, commit edilmiş `.env`, loglara düşen hassas veri.
- **Bağımlılıklar/yapılandırma:** bilinen zafiyetler (gerekirse web araması), güvensiz varsayılanlar.
- **i18n/gizlilik:** PII ve öğrenci verisi ele alınışı.

## 3. Kurallar
- Her bulguda: başlık, önem (Kritik/Yüksek/Orta/Düşük), etki, konum (dosya:satır),
  kanıt (kod alıntısı), önerilen düzeltme.
- Kanıtsız "güvenli/güvensiz" deme; güven seviyesi ekle.

## 4. Çıktı formatı
1. **Kapsam** (incelenen / incelenmeyen).
2. **Bulgular** (önem sırasına göre).
3. **Genel duruş** özeti ve en yüksek öncelikli aksiyonlar.
4. **Devir:** düzeltmeler ilgili agent'a (backend/frontend/database/ai-engineer) iletilir.
5. Read-only teyidi: hiçbir yazma işlemi yapılmadı.
