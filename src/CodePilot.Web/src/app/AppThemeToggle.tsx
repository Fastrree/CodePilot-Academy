import { useTranslation } from "react-i18next";
import { ThemeToggle } from "../theme";

/**
 * App-layer adapter for the theme control.
 *
 * It exists because the same four labels are needed at every app-layer call site of
 * the control (the shell and the design-system showcase). The Design System component
 * itself stays free of i18next and of any locale state.
 */
export function AppThemeToggle() {
  const { t } = useTranslation();

  return (
    <ThemeToggle
      label={t("theme.label")}
      labels={{
        light: t("theme.light"),
        dark: t("theme.dark"),
        system: t("theme.system"),
      }}
    />
  );
}
