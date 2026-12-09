---
name: security-review
description: Use when reviewing CodePilot Academy for security — OWASP Top 10, authentication and authorization, tenant and user data isolation, secrets management, prompt-injection risk, and the arbitrary-code-execution sandbox threat surface. Load before merging security-relevant changes or when threat-modeling the product.
---

# Security Review — CodePilot Academy

## 1. Amaç
CodePilot Academy'nin saldırı yüzeyini sistematik biçimde değerlendirmek: kimlik doğrulama/yetkilendirme, tenant ve kullanıcı verisi izolasyonu, secrets yönetimi, AI prompt-injection ve en kritik yüzey olan **rastgele kod çalıştırma (arbitrary-code-execution) sandbox'ı**. Bulguları severity + kanıt + düzeltme ile raporlamak ve kritik bulgu açıkken merge'i engellemek.

## 2. Ne zaman kullanılır
- Auth/authz, oturum, token veya izin modeli değiştiğinde.
- Kullanıcı girdisi işlenen veya çıktı döndürülen endpoint'lerde.
- Dosya yükleme, dış entegrasyon veya yeni bağımlılık eklendiğinde.
- Execution sandbox, AI Tutor araçları (tool) veya RAG akışı değiştiğinde.
- Secrets/config yönetimi dokunduğunda.
- Release öncesi ve sonrası güvenlik değerlendirmesinde.

## 3. Gerekli girdiler
- Değişiklik diff'i / PR ve etkilenen endpoint'ler.
- Threat model ve veri akışı (trust boundary'ler).
- Kimlik doğrulama/yetkilendirme modeli (roller, policy'ler, tenant).
- Şema ve RLS politikaları.
- Bağımlılık listesi ve sürümleri.

## 4. Adım adım iş akışı
1. Değişikliğin trust boundary'lerini ve veri akışını çıkar; saldırgan kontrollü girdileri işaretle.
2. OWASP Top 10 (2025) başlıklarını tek tek tara (bkz. kontrol listesi).
3. Authn/authz: her endpoint'te kimlik + yetki; IDOR/BOLA/BFLA için nesne ve fonksiyon düzeyi kontrol.
4. Tenant izolasyonu: sorgular `tenant_id` filtresi taşıyor mu; RLS aktif mi.
5. Girdi işleme: validation, output encoding, parametreli sorgu, SSRF için allowlist.
6. Secrets: kaynak koda/config'e sızmış mı; frontend bundle'da var mı.
7. AI güvenliği: prompt injection, tool izinleri, RAG kaynak zehirlenmesi; kullanıcı girdisi asla sistem talimatı olarak yorumlanmaz.
8. Sandbox: container/gVisor izolasyonu, kaynak limitleri, ağ yokluğu, seccomp, salt-okunur FS, süreç/süre limitleri.
9. Bulguları severity (Critical/High/Medium/Low) + kanıt + öneriyle raporla; düzeltme testi iste.
10. Evidence ile kapat; kritik bulgu açıkken merge etme.

## 5. Proje konvansiyonları
- Least privilege her katmanda; varsayılan reddet (deny-by-default).
- Secrets yalnızca server-side (env/Key Vault); kaynak koda ve frontend bundle'a asla yazılmaz.
- Yetkilendirme policy tabanlı; her kaynakta owner/tenant kontrolü zorunlu.
- Development-AI ile runtime-AI ayrı: geliştirme credential ve araçları runtime'a açılmaz.
- Tüm kullanıcı girdisi güvensiz kabul edilir; doğrulama server-side yapılır.
- Audit logları tutulur, PII loglanmaz.
- AI tool'ları explicit allowlist ve yetkiyle çağrılır (least privilege, human-in-the-loop).
- Execution sandbox en yüksek riskli yüzey; ağ ve host erişimi kapalıdır.

## 6. Kalite kontrol listesi
- [ ] Her endpoint authn + authz içeriyor.
- [ ] IDOR/BOLA/BFLA için nesne-sahiplik ve rol kontrolü var.
- [ ] Tenant filtresi + RLS doğrulandı.
- [ ] Girdi validation ve çıktı encoding; XSS/SQLi/SSRF kapalı.
- [ ] Secrets source control ve frontend bundle'da yok.
- [ ] Hassas işlemlerde rate limiting ve idempotency var.
- [ ] AI prompt-injection ve tool izin sınırları test edildi.
- [ ] Sandbox: ağ/kaynak/FS izolasyonu ve limitler doğrulandı.
- [ ] Bağımlılık CVE taraması temiz veya kabul edilmiş.
- [ ] Bulgular severity + kanıt + düzeltme ile kayıtlı.

## 7. Yaygın hatalar
- Yalnızca UI'de gizlemeyi (client-side) yetkilendirme sanmak.
- Kimliği doğrulayıp nesne sahipliğini kontrol etmemek (IDOR/BOLA).
- Bir sorguda tenant filtresini unutup veri sızdırmak.
- Secrets'ı `appsettings.json`/git'e koymak.
- Kullanıcı girdisini LLM'e sistem talimatı gibi geçirmek (prompt injection).
- AI tool'una geniş yetki (dosya/ağ/shell) vermek.
- Sandbox'ta ağ erişimi veya host mount bırakmak.
- Ham/genel hata mesajlarıyla bilgi sızdırmak.

## 8. Doğrulama adımları
- Yetki testleri: anonim/yanlış rol/yanlış tenant ile endpoint çağır → 401/403/404 bekle.
- Bağımlılık taraması: `dotnet list package --vulnerable` ve `npm audit` çıktısı.
- Secret scan (gitleaks benzeri) sonucu.
- Prompt-injection denemesi: zararlı girdinin tool çağrısına dönüşmediğini kanıtla.
- Sandbox escape denemeleri (ağ, dosya, süreç) ve limit testleri.
- Evidence: komut/test çıktıları ve bulgu kayıtları.

## 9. Güvenlik değerlendirmeleri
Bu bölüm skill'in çekirdeğidir; taranacak alanlar:
- OWASP Top 10 (2025): broken access control, injection, security misconfiguration, supply-chain failures, authentication failures, integrity failures, logging/monitoring failures, SSRF vb.
- Authn: güçlü credential, MFA, kısa token ömrü ve rotation, güvenli oturum yönetimi.
- Authz: deny-by-default, resource-level kontrol; rol + sahiplik birlikte.
- Tenant izolasyonu: RLS + uygulama filtresi (defense-in-depth).
- Secrets: server-side, rotate edilebilir, loglanmaz, bundle'a girmez.
- Prompt injection: girdi/veri asla talimat değildir; tool allowlist + least privilege + insan onayı.
- Execution sandbox: container/gVisor, seccomp/AppArmor, salt-okunur FS, kapalı ağ, CPU/bellek/zaman/süreç limitleri, ayrı düşük-yetkili kullanıcı.
- Supply chain: sabitlenmiş/imzalı bağımlılık, SBOM, düzenli CVE takibi.
