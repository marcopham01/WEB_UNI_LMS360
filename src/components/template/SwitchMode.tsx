import { MoonIcon, SunIcon } from "@heroicons/react/24/outline";
import { useTranslation } from "react-i18next";

import { useThemeContext } from "@/app/contexts/theme/context";

/**
 * Single icon toggle: shows the icon of the ACTIVE mode (sun = light, moon =
 * dark) and flips light↔dark on click.
 */
export function SwitchMode() {
  const { t } = useTranslation();
  const { isDark, setThemeMode } = useThemeContext();

  return (
    <button
      type="button"
      onClick={() => setThemeMode(isDark ? "light" : "dark")}
      aria-label={
        isDark
          ? t("nav.theme.to_light", "Chuyển giao diện sáng")
          : t("nav.theme.to_dark", "Chuyển giao diện tối")
      }
      className="dark:text-dark-200 dark:hover:bg-dark-600 flex size-9 shrink-0 items-center justify-center rounded-lg text-gray-600 transition-colors hover:bg-gray-100"
    >
      {isDark ? (
        <MoonIcon className="size-5" />
      ) : (
        <SunIcon className="size-5" />
      )}
    </button>
  );
}
