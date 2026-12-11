import { useEffect, useState, type ChangeEvent } from "react";
import { useTranslation } from "react-i18next";
import { FormField, Select } from "../components";
import { LOCALES, isSupportedLocale, useLocale, type LocaleCode } from "../i18n";
import styles from "./LanguageSwitcher.module.css";

/** Display name of a locale, in that language (endonym), from the registry. */
function endonymOf(locale: LocaleCode): string {
  return LOCALES.find((entry) => entry.code === locale)?.endonym ?? locale;
}

/**
 * App-layer language picker.
 *
 * It is driven entirely by the central locale registry — adding a language needs no
 * change here — shows each language's own name, and delegates the switch to
 * `useLocale().setLocale`, so the 4b race/serialisation guards stay the single
 * implementation. The Design System `FormField`/`Select` provide the label, error
 * wiring and focus behaviour.
 */
export function LanguageSwitcher() {
  const { t } = useTranslation();
  const { locale, isChanging, error, setLocale } = useLocale();
  /** Locale the user asked for, cleared once its switch settles. */
  const [pending, setPending] = useState<LocaleCode | null>(null);
  /** Polite announcement for screen readers after a successful change. */
  const [announcement, setAnnouncement] = useState<string | null>(null);

  useEffect(() => {
    if (pending === null) {
      return;
    }
    if (error) {
      setPending(null);
      setAnnouncement(null);
      return;
    }
    if (!isChanging && locale === pending) {
      setAnnouncement(t("language.changed", { language: endonymOf(locale) }));
      setPending(null);
    }
  }, [error, isChanging, locale, pending, t]);

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const next = event.target.value;
    if (!isSupportedLocale(next) || next === locale) {
      return; // registry allowlist; re-selecting the active language is a no-op
    }
    setAnnouncement(null);
    setPending(next);
    void setLocale(next);
  };

  return (
    <>
      <FormField label={t("language.label")} error={error ? t("language.load", { ns: "errors" }) : undefined}>
        <Select
          options={LOCALES.map((entry) => ({ value: entry.code, label: entry.endonym }))}
          value={locale}
          onChange={handleChange}
          disabled={isChanging}
          aria-busy={isChanging || undefined}
        />
      </FormField>
      <p role="status" className={styles.srOnly}>
        {announcement ?? ""}
      </p>
    </>
  );
}
