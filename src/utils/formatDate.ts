import { useTranslation } from "react-i18next";

/** Placeholder rendered for null / empty / Unix-epoch dates. */
export const EMPTY_DATE_PLACEHOLDER = "—";

/**
 * Returns true when the given value is null/empty or a Unix-epoch sentinel
 * (e.g. "1970-01-01", epoch 0) that should be shown as a dash instead of a date.
 */
export function isEmptyDate(dateValue: unknown): boolean {
  if (dateValue === null || dateValue === undefined || dateValue === "") return true;
  if (typeof dateValue === "number" && dateValue <= 0) return true;
  if (typeof dateValue === "string") {
    const trimmed = dateValue.trim();
    if (
      trimmed === "" ||
      trimmed === "0" ||
      trimmed === "0001-01-01" ||
      trimmed.startsWith("0001-01-01") ||
      trimmed === "1970-01-01" ||
      trimmed.startsWith("1970-01-01T00:00:00")
    ) {
      return true;
    }
  }
  const d = new Date(dateValue as string | number | Date);
  if (isNaN(d.getTime())) return true;
  // Treat the Unix epoch (and anything before) as "unset".
  if (d.getTime() <= 0) return true;
  return false;
}

/**
 * Formats a date string to locale-specific format
 * @param dateValue - The date string to format
 * @param locale - Optional locale override (defaults to current i18n language)
 * @returns Formatted date string, or a dash for null/empty/epoch dates
 */
export function formatDate(dateValue: string | Date, locale?: string): string {
  const { i18n } = useTranslation();
  if (isEmptyDate(dateValue)) return EMPTY_DATE_PLACEHOLDER;
  const targetLocale = locale || (i18n.language === "vi" ? "vi-VN" : "en-US");
  return new Date(dateValue).toLocaleDateString(targetLocale);
}

/**
 * Hook version of formatDate for use in React components
 * @param dateValue - The date string to format
 * @returns Formatted date string, or a dash for null/empty/epoch dates
 */
export function useFormatDate() {
  const { i18n } = useTranslation();

  return (dateValue: string | Date) => {
    if (isEmptyDate(dateValue)) return EMPTY_DATE_PLACEHOLDER;
    const locale = i18n.language === "vi" ? "vi-VN" : "en-US";
    return new Date(dateValue).toLocaleDateString(locale);
  };
}
