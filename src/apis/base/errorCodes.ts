/**
 * All error codes returned by the backend (ginwrapper/context.go).
 * Each code maps to an i18n key: errors.<code>
 *
 * Frontend resolution order:
 *   1. i18next.t(`errors.${code}`)  — translated for current locale
 *   2. backend `message` field       — Vietnamese fallback from server
 *   3. i18next.t('errors.generic')  — last-resort generic message
 */
export const ERROR_CODES = {
  // Auth
  TOKEN_EXPIRED: "token_expired_exception",
  INVALID_CREDENTIAL: "invalid_credential_exception",
  REQUIRED_CHANGE_PASSWORD: "required_change_password_exception",
  ACCESS_DENIED: "access_denied_exception",
  RESOURCE_FORBIDDEN: "resource_forbidden_exception",

  // Validation
  INVALID_PARAMETER: "invalid_parameter_exception",

  // Not found
  REQUEST_NOT_FOUND: "request_not_found_exception",
  USER_NOT_FOUND: "user_not_found_exception",
  CLIENT_NOT_FOUND: "client_not_found_exception",
  IMAGE_NOT_FOUND: "image_not_found_exception",
  FILE_NOT_FOUND: "file_not_found_exception",
  ACCESS_KEY_NOT_FOUND: "access_key_not_found_exception",

  // File size / format
  IMAGE_TOO_LARGE: "image_too_large_exception",
  FILE_TOO_LARGE: "file_too_large_exception",
  INVALID_IMAGE_FORMAT: "invalid_image_format_exception",
  INVALID_FILE_FORMAT: "invalid_file_format_exception",

  // Exam
  EXAM_SUBMITTED: "exam_submitted_exception",
  EXAM_RULE_VIOLATED: "exam_rule_violated_exception",
  EXAM_RULE_OPEN_FROM: "exam_rule_open_from_exception",

  // Misc
  REQUEST_TIMEOUT: "request_timeout_exception",
  INTERNAL_SERVER_ERROR: "internal_server_error",
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];
