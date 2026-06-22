import { AxiosRequestConfig } from "axios";
import i18next from "i18next";
import { toast } from "sonner";
import { ApiErrorItem } from "@/apis/types";
import { urlWithParams, getAccessToken, isExpiredToken, logout } from "@/utils/apiUtils";
import { useAuthStore } from "@/stores/authStore";
import { createAxiosClient, isResponseError, refreshAccessToken } from "./axiosClient";

interface ConfigType {
  showError?: boolean;
  overrideErrorMessage?: string | null;
  showWarn?: boolean;
  overrideWarnMessage?: string | null;
}

const axiosClient = createAxiosClient();

/**
 * Translate a backend error item to the user's current locale.
 *
 * Resolution order:
 *   1. i18next.t(`errors.${code}`) — translated for current locale
 *   2. backend `message`            — Vietnamese fallback from server
 *   3. i18next.t('errors.generic') — last-resort generic message
 */
function translateApiError(error: ApiErrorItem): string {
  const key = `errors.${error.code}`;
  const translated = i18next.t(key, { defaultValue: "" });
  if (translated) return translated;
  if (error.message) return error.message;
  return i18next.t("errors.generic");
}

/**
 * Extract the first error item from an axios error response.
 * Backend shape: { errors: [{ code, message, detail? }] }
 */
function extractApiError(error: any): ApiErrorItem | null {
  return error?.response?.data?.errors?.[0] ?? null;
}

class ApiService {
  static handleError(error: any, showMessage: boolean) {
    const apiError = extractApiError(error);
    const msg = apiError
      ? translateApiError(apiError)
      : (error?.message ?? i18next.t("errors.generic"));

    if (msg && showMessage) {
      toast.error(msg);
    }

    throw error;
  }

  static async axiosRequest<T = any>(
    url: string,
    options: AxiosRequestConfig = {},
    params: Record<string, any> = {},
    extra: ConfigType = {
      showError: true,
      showWarn: true,
      overrideErrorMessage: null,
      overrideWarnMessage: null,
    },
  ): Promise<T> {
    const urlObject = urlWithParams(url, params);

    const config = {
      url: urlObject.toString(),
      ...options,
    };

    try {
      const response = await axiosClient<T>(config);

      if (isResponseError(response)) {
        throw response;
      }

      // Handle warnings
      const warnMsg =
        extra?.overrideWarnMessage || (response as any)?.data?.warns?.message;

      if (warnMsg && extra?.showWarn) {
        if (Array.isArray(warnMsg)) {
          warnMsg.forEach((msg) => toast.warning(msg));
        } else {
          toast.warning(warnMsg);
        }
      }

      return response as T;
    } catch (error: any) {
      // Request aborted before sending because there was no valid session —
      // stay silent, the auth flow already handles the redirect to login.
      if (error?.noSession) {
        throw error;
      }
      const apiError = extractApiError(error);
      const msg =
        extra?.overrideErrorMessage ??
        (apiError ? translateApiError(apiError) : null) ??
        i18next.t("errors.generic");

      if (msg && extra?.showError) {
        toast.error(msg);
      }

      throw error;
    }
  }

  static async fetchJSON<T = any>(
    url: string,
    options: RequestInit = {},
    params: Record<string, any> = {},
    showMessage = true,
  ): Promise<T> {
    if (isExpiredToken()) {
      // Token expired. If we hold a refresh token, transparently refresh first
      // (shares the same single-flight promise as the axios path) instead of
      // logging out. Only abort when refresh is impossible/failed.
      const hasRefreshToken = !!useAuthStore.getState().refreshToken;
      const refreshed = hasRefreshToken
        ? await refreshAccessToken()
        : null;
      if (!refreshed) {
        // No valid session — clear state and abort silently (no toast spam).
        // The route guards redirect to the login screen.
        logout();
        throw new Error("Token expired");
      }
    }

    const urlObject = urlWithParams(url, params);
    const token = getAccessToken();
    const headers = {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
      ...(token && { Authorization: token }),
    };

    try {
      const response = await fetch(urlObject, { ...options, headers });

      if (response.status >= 400) {
        throw await response.json();
      }

      return (await response.json()) as T;
    } catch (error) {
      ApiService.handleError(error, showMessage);
      throw error as any;
    }
  }

  static async fetchJSONNoToken<T = any>(
    url: string,
    options: RequestInit = {},
    params: Record<string, any> = {},
    showMessage = true,
  ): Promise<T> {
    const urlObject = urlWithParams(url, params);
    const headers = {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    };

    try {
      const response = await fetch(urlObject, { ...options, headers });

      if (response.status >= 400) {
        throw await response.json();
      }

      return (await response.json()) as T;
    } catch (error) {
      ApiService.handleError(error, showMessage);
      throw error as any;
    }
  }
}

export default ApiService;
