---
name: react-frontend
description: Use when building or reviewing the React + TypeScript frontend of CodePilot Academy — component architecture, state and data fetching, forms and validation, accessibility (WCAG 2.2 AA), theming (light/dark/system), i18n (EN/TR), and the Monaco editor integration. Load for any client-side UI change.
---

# React Frontend — CodePilot Academy

## 1. Amaç
React 18+ / TypeScript strict frontend'i; küçük, erişilebilir ve test edilebilir bileşenlerle üretmek. Sunucu durumunu tek bir veri katmanında (TanStack Query) yönetmek, formları şema tabanlı doğrulamak, tüm kullanıcı metnini i18n üzerinden EN/TR sunmak ve marka temasını (navy #101827, blue #3987F6, accent #8CC8FF, light #F7F9FC) light/dark/system modlarında tutarlı uygulamak.

## 2. Ne zaman kullanılır
- Yeni component/page/route eklerken veya mevcut UI'yi değiştirirken.
- Veri çekme, cache, invalidation veya global state dokunulduğunda.
- Form, doğrulama veya hata durumu tasarlanırken.
- Tema, renk, tipografi veya `dark`/`system` davranışı değiştiğinde.
- Kullanıcıya görünen yeni metin eklendiğinde (i18n zorunlu).
- Monaco editor entegrasyonu veya konfigürasyonu değiştiğinde.

## 3. Gerekli girdiler
- Tasarım/referans ve kabul kriterleri; responsive gereksinimler.
- API sözleşmesi (endpoint, DTO) veya mock.
- i18n anahtarları ve EN + TR çeviri taslakları.
- Tema token'ları (renk, spacing, radius, tipografi).
- Erişilebilirlik gereksinimleri (WCAG 2.2 AA).

## 4. Adım adım iş akışı
1. Bileşeni ayrıştır: presentation (props) ve container (veri/kontrol) sorumluluklarını netleştir.
2. Props/state tiplerini strict TS ile tanımla; `any` kullanma.
3. Veri çekmeyi TanStack Query ile yap; loading / error / empty durumlarını tasarla.
4. Formu `react-hook-form` + `zod` ile kur; şema ile doğrula, hataları i18n ile göster.
5. Tüm kullanıcı metnini `t('domain.key')` anahtarına taşı; EN ve TR karşılıklarını ekle.
6. Stilleri tema token'ları üzerinden ver; `prefers-color-scheme` ile `system` desteği ekle.
7. Erişilebilirlik: semantik HTML, ARIA, klavye navigasyonu, görünür focus, renk kontrastı.
8. Monaco'yu lazy-load et, worker ve tema ayarlarını yap, teardown'da `dispose` et.
9. Testleri yaz (Vitest + Testing Library); kritik kullanıcı akışı için Playwright.
10. Evidence topla ve Regression Guard 4 sorusunu yanıtla.

Bileşen örneği:

```tsx
type LessonCardProps = {
  lesson: { id: string; title: string; slug: string };
  onSelect: (id: string) => void;
};

export function LessonCard({ lesson, onSelect }: LessonCardProps) {
  const { t } = useTranslation();
  return (
    <article className="rounded-xl bg-surface p-4 shadow-sm">
      <h3 className="text-lg font-semibold text-foreground">{lesson.title}</h3>
      <button
        type="button"
        className="mt-2 rounded-md bg-primary px-3 py-1.5 text-white focus-visible:outline focus-visible:outline-2"
        onClick={() => onSelect(lesson.id)}
        aria-label={t('lesson.openAria', { title: lesson.title })}
      >
        {t('lesson.open')}
      </button>
    </article>
  );
}
```

Veri çekme:

```tsx
const { data, isPending, isError } = useQuery({
  queryKey: ['lessons', courseId],
  queryFn: () => api.getLessons(courseId),
  staleTime: 30_000,
});
```

Form + şema:

```tsx
const schema = z.object({
  email: z.string().email(),
  password: z.string().min(12),
});
type FormValues = z.infer<typeof schema>;

const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
  resolver: zodResolver(schema),
});
```

Monaco entegrasyonu:

```tsx
const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);

useEffect(() => {
  let disposed = false;
  (async () => {
    const monaco = await import('monaco-editor');
    if (disposed || !elRef.current) return;
    editorRef.current = monaco.editor.create(elRef.current, {
      value,
      language: 'csharp',
      theme: theme === 'dark' ? 'vs-dark' : 'vs',
      automaticLayout: true,
      minimap: { enabled: false },
    });
  })();
  return () => {
    disposed = true;
    editorRef.current?.dispose();
    editorRef.current = null;
  };
}, []);
```

## 5. Proje konvansiyonları
- React + TypeScript strict; `any` yasak (zorunluysa gerekçe + `eslint-disable` açıklaması).
- Veri çekme tek yerde: TanStack Query; ham `fetch` yalnızca API katmanında.
- Global state minimal: sunucu durumu Query'de; kalanı context + `useState`.
- i18n zorunlu: literal UI metni yok; `t('domain.key')`; İngilizce kanonik.
- Tema: CSS değişkenleri/token'lar; marka renkleri sabit; `system` desteği.
- Erişilebilirlik: WCAG 2.2 AA, klavye erişimi, görünür focus, doğru `aria-*`.
- Dosya adı `PascalCase.tsx`; hook `use*.ts`; bileşen başına tek sorumluluk.
- Monaco izole ve lazy; ağır bağımlılığı ana bundle'a koyma.
- Hata sınırı (ErrorBoundary) ve boş/yükleniyor durumları standart.

## 6. Kalite kontrol listesi
- [ ] `any` yok; tipler strict.
- [ ] Tüm kullanıcı metni i18n anahtarı; EN + TR mevcut.
- [ ] Loading / empty / error durumları tasarlı.
- [ ] Klavye ile tam gezilebilir; focus görünür.
- [ ] Renk kontrastı AA; tema light/dark/system çalışıyor.
- [ ] Form doğrulaması zod ile; hata mesajları i18n.
- [ ] Monaco lazy ve teardown'da dispose ediliyor.
- [ ] Testler (Vitest/RTL) yeşil; komut çıktısıyla kanıtlı.
- [ ] Regression Guard 4 sorusu yanıtlandı.

## 7. Yaygın hatalar
- `any` veya `as unknown as` ile tip kaçırma.
- UI metnini JSX içine gömmek (i18n ihlali).
- Sunucu durumunu global store'a kopyalamak (Query yerine gereksiz senkronizasyon).
- `useEffect` ile manuel veri çekip race condition oluşturmak.
- Erişilebilirliği atlayıp `div`'e `onClick` bağlamak (klavye erişimi yok).
- Tema renklerini hardcode etmek; token kullanmamak.
- Monaco'yu her render'da yeniden oluşturmak veya dispose etmemek (memory leak).
- Düşük kontrastlı metin/buton (AA ihlali).

## 8. Doğrulama adımları
- `npm run build` (tsc strict) ve `npm run test` çıktısını ekle.
- `@axe-core/react` veya Lighthouse ile erişilebilirlik taraması yap.
- Klavye ile akışı elle çalıştır; focus sırasını doğrula.
- EN ve TR locale'de render et; metin taşması/kırpılmayı kontrol et.
- dark/system tema geçişini doğrula.
- Kullanıcının ilk eylemini (Regression Guard d) çalıştır.

## 9. Güvenlik değerlendirmeleri
- XSS: kullanıcı içeriğini `dangerouslySetInnerHTML` ile basma; gerekirse sanitize et.
- Token/secret frontend'te tutulmaz; httpOnly cookie tercih edilir, `localStorage`'da token saklamaktan kaçınılır.
- Yetkilendirme sunucuda uygulanır; UI'de gizleme güvenlik sayılmaz.
- CSRF için SameSite cookie + token; CORS daraltılır.
- Monaco yalnızca kod render eder; kullanıcı kodunu tarayıcıda asla çalıştırma veya `eval` etme — execution backend sandbox'ta yapılır.
- i18n interpolation değerleri escape edilir; çeviri metinleri enjeksiyona kapalı tutulur.
