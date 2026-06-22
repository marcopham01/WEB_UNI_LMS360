// Import Dependencies
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import clsx from "clsx";

// Local Imports
import { useLocaleContext } from "@/app/contexts/locale/context";
import {
  languageFlags,
  languageNames,
  supportedLanguages,
  LocaleCode,
} from "@/i18n/langs";

// ----------------------------------------------------------------------

/**
 * Compact language switcher: the trigger shows only the flag of the ACTIVE
 * language; clicking opens a dropdown of available languages (flag + name).
 */
const LanguageSelector = () => {
  const { locale, updateLocale } = useLocaleContext();
  const active = (locale as LocaleCode) ?? supportedLanguages[0];

  return (
    <Menu as="div" className="relative">
      <MenuButton
        aria-label="Ngôn ngữ / Language"
        className="dark:hover:bg-dark-600 flex size-9 shrink-0 items-center justify-center rounded-lg text-xl leading-none transition-colors hover:bg-gray-100"
      >
        <span>{languageFlags[active]}</span>
      </MenuButton>
      <MenuItems
        anchor="bottom end"
        className="dark:bg-dark-700 dark:border-dark-600 z-50 mt-1 min-w-[11rem] rounded-xl border border-gray-200 bg-white p-1 shadow-xl focus:outline-none"
      >
        {supportedLanguages.map((code) => (
          <MenuItem key={code}>
            {({ focus }) => (
              <button
                type="button"
                onClick={() => {
                  if (code !== active) void updateLocale(code);
                }}
                className={clsx(
                  "flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
                  code === active
                    ? "text-primary-600 dark:text-primary-400 font-medium"
                    : "dark:text-dark-200 text-gray-700",
                  focus && "bg-gray-100 dark:bg-dark-600",
                )}
              >
                <span className="text-base leading-none">
                  {languageFlags[code]}
                </span>
                <span>{languageNames[code]}</span>
              </button>
            )}
          </MenuItem>
        ))}
      </MenuItems>
    </Menu>
  );
};

export { LanguageSelector };
