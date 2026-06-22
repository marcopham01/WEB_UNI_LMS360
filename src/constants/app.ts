export const APP_NAME = "UNI360";
export const APP_KEY = "uni360";

// Redirect Paths
export const REDIRECT_URL_KEY = "redirect";
export const HOME_PATH = "/";
export const GHOST_ENTRY_PATH = "/login";
export const CHANGE_PASSWORD_PATH = "/change-password";

// Account onboarding progress. 0 = normal; any other value means the account
// must change its password before it can use the app (BE: AccountProgressNormal).
export const ACCOUNT_PROGRESS_NORMAL = 0;

// Navigation Types
export type NavigationType = "root" | "group" | "collapse" | "item" | "divider";

export const COLORS = [
  "neutral",
  "primary",
  "secondary",
  "info",
  "success",
  "warning",
  "error",
] as const;

export type ColorType = (typeof COLORS)[number];
