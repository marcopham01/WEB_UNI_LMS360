/**
 * Shared utilities for data transformation in management-user module
 */

/**
 * Format date string to ISO format for API
 * @param dateString - Date string in format YYYY-MM-DD
 * @returns ISO string or empty string if invalid
 */
export const formatDateToISO = (
  dateString: string | undefined | null,
): string => {
  if (!dateString) return "";

  // Create date object and set to start of day UTC
  const date = new Date(dateString + "T00:00:00Z");

  // Validate date
  if (isNaN(date.getTime())) {
    console.warn(`Invalid date string: ${dateString}`);
    return "";
  }

  return date.toISOString();
};

/**
 * Remove undefined and null values from object
 * @param obj - Object to clean
 * @returns Cleaned object
 */
export const removeEmptyValues = <T extends Record<string, any>>(
  obj: T,
): Partial<T> => {
  return Object.fromEntries(
    Object.entries(obj).filter(
      ([_, value]) => value !== undefined && value !== null,
    ),
  ) as Partial<T>;
};

/**
 * Convert string IDs to numbers
 * @param ids - Object containing ID fields
 * @returns Object with numeric IDs
 */
export const convertIdsToNumber = <T extends Record<string, any>>(
  ids: T,
  idFields: (keyof T)[],
): T => {
  const result = { ...ids };

  idFields.forEach((field) => {
    if (
      result[field] !== undefined &&
      result[field] !== null &&
      result[field] !== ""
    ) {
      result[field] = Number(result[field]) as T[keyof T];
    }
  });

  return result;
};
