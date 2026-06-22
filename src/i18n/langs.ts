// Language configuration for i18n
export type LocaleCode = "vi" | "en";

export const supportedLanguages: LocaleCode[] = ["vi", "en"];

// Language display names
export const languageNames: Record<LocaleCode, string> = {
  vi: "Tiếng Việt",
  en: "English",
};

// Language flags or icons (optional)
export const languageFlags: Record<LocaleCode, string> = {
  vi: "🇻🇳",
  en: "🇺🇸",
};

// ---------------------------------------------------------------------------
// Module loaders
// Thêm module mới vào đây — mỗi module là 1 import động.
// Tất cả đều được merge vào namespace "translations" nên `t("module.key")`
// tiếp tục hoạt động mà không cần đổi code.
// ---------------------------------------------------------------------------

type ModuleLoader = () => Promise<Record<string, unknown>>;

const moduleLoaders: Record<LocaleCode, ModuleLoader[]> = {
  en: [
    () => import("./locales/en/translations.json").then((m) => m.default),
    () => import("./locales/en/errors.json").then((m) => m.default as Record<string, unknown>),
    // Thêm module mới ở đây, ví dụ:
    // () => import("./locales/en/courses.json").then((m) => m.default),
  ],
  vi: [
    () => import("./locales/vi/translations.json").then((m) => m.default),
    () => import("./locales/vi/errors.json").then((m) => m.default as Record<string, unknown>),
    // Thêm module mới ở đây, ví dụ:
    // () => import("./locales/vi/courses.json").then((m) => m.default),
  ],
};

/** Merge tất cả module files của 1 locale thành 1 object duy nhất */
async function loadLocaleResources(
  lang: LocaleCode,
): Promise<Record<string, unknown>> {
  const results = await Promise.all(moduleLoaders[lang].map((fn) => fn()));
  return Object.assign({}, ...results);
}

// ---------------------------------------------------------------------------

export const locales = {
  en: {
    label: "English",
    dayjs: () => import("dayjs/locale/en"),
    flatpickr: null,
    i18n: () => loadLocaleResources("en"),
    flag: "usa",
  },
  vi: {
    label: "Tiếng Việt",
    dayjs: () => import("dayjs/locale/vi"),
    flatpickr: () =>
      import("./locales/flatpick-vi").then((module) => module.Vietnamese),
    i18n: () => loadLocaleResources("vi"),
    flag: "vietnam",
  },
};

export type Dir = "ltr" | "rtl";
