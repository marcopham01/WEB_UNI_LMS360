import axios, { InternalAxiosRequestConfig } from "axios";
import { getAccessToken, isExpiredToken, logout } from "@/utils/apiUtils";
import { useAuthStore } from "@/stores/authStore";
import { ERROR_CODES } from "./errorCodes";

// Error thrown by the request interceptor when there is no usable session. It
// carries `noSession` so callers (Api.service) can stay silent instead of
// surfacing a toast for a request that was never sent.
export interface NoSessionError extends Error {
  noSession: true;
}

// Axios config augmented with a one-shot retry flag so a request is retried at
// most once after a transparent refresh (loop guard).
interface RetryableConfig extends InternalAxiosRequestConfig {
  _retried?: boolean;
}

// ---------------------------------------------------------------------------
// Transparent refresh — single-flight
//
// WHERE: the proactive refresh lives primarily in the REQUEST interceptor. The
// existing request interceptor already aborts when the access token is expired,
// so the cleanest place to recover is BEFORE the request is sent: if the token
// is expired but a refresh token exists, refresh first, then attach the new
// access token. The RESPONSE interceptor keeps a defensive retry-once for the
// case where the server returns 401 on a token the client still believed valid
// (clock skew, server-side revocation before `exp`).
//
// SINGLE-FLIGHT: a module-level `refreshPromise` ensures that N concurrent
// requests hitting an expired/401 state trigger exactly ONE network refresh;
// all of them await the same promise and reuse its result.
// ---------------------------------------------------------------------------
let refreshPromise: Promise<string | null> | null = null;

async function runRefresh(): Promise<string | null> {
  const stored = useAuthStore.getState().refreshToken;
  if (!stored) return null;
  // Lazy import to avoid a static import cycle:
  // auth.ts -> Api.service.ts -> axiosClient.ts -> auth.ts.
  const { AuthApi } = await import("@/apis/modules/auth");
  const res = await AuthApi.refreshToken({ refresh_token: stored });
  const newAccess = res?.data?.access_token;
  const newRefresh = res?.data?.refresh_token;
  if (!newAccess || !newRefresh) return null;
  useAuthStore.getState().setTokens(newAccess, newRefresh);
  return newAccess;
}

// Coalesce concurrent refreshes into one in-flight call. Resolves to the new
// access token, or null on failure / no stored refresh token. Exported so the
// raw-fetch path (Api.service.fetchJSON) shares the SAME single-flight promise.
export function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = runRefresh()
      .catch(() => null)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export const createAxiosClient = () => {
  const axiosClient = axios.create({
    headers: {
      "content-type": "application/json",
    },
  });

  axiosClient.interceptors.request.use(async (config) => {
    const token = getAccessToken();

    // Happy path: a present, unexpired token.
    if (token && !isExpiredToken(token)) {
      config.headers.Authorization = token;
      return config;
    }

    // Token missing or expired. If we hold a refresh token, proactively refresh
    // (single-flight) and attach the new access token instead of aborting.
    const hasRefreshToken = !!useAuthStore.getState().refreshToken;
    if (hasRefreshToken) {
      const newAccess = await refreshAccessToken();
      if (newAccess) {
        config.headers.Authorization = newAccess;
        return config;
      }
    }

    // No valid session and no way to recover → clear any stale state and ABORT
    // the request before it is sent. The auth flow / route guards handle showing
    // the login screen; aborting silently avoids toast spam + a BE 401.
    logout();
    const err = new Error("NO_VALID_SESSION") as NoSessionError;
    err.noSession = true;
    return Promise.reject(err);
  });

  axiosClient.interceptors.response.use(
    (response) => response.data,
    async (error) => {
      const status = error?.response?.status;
      const code = error?.response?.data?.errors?.[0]?.code;
      const originalConfig = error?.config as RetryableConfig | undefined;

      // A "must change password" 401 is not a session failure — the user keeps
      // their token and is routed to the change-password screen. Logging out
      // here would trap them (they could never reach that screen).
      if (status === 401 && code === ERROR_CODES.REQUIRED_CHANGE_PASSWORD) {
        return Promise.reject(error);
      }

      if (status === 401) {
        const isRefreshCall = (originalConfig?.url ?? "").includes(
          "/refresh_token",
        );
        const hasRefreshToken = !!useAuthStore.getState().refreshToken;

        // Defensive retry-once: server rejected a token the client thought was
        // valid. Refresh (single-flight) and replay the original request a
        // single time. Guards: never refresh the refresh call itself (loop),
        // and only retry a request that hasn't already been retried.
        if (
          originalConfig &&
          !originalConfig._retried &&
          !isRefreshCall &&
          hasRefreshToken
        ) {
          const newAccess = await refreshAccessToken();
          if (newAccess) {
            originalConfig._retried = true;
            originalConfig.headers.Authorization = newAccess;
            return axiosClient(originalConfig);
          }
        }

        // Refresh impossible/failed → real session loss.
        logout();
      }

      return Promise.reject(error);
    },
  );

  return axiosClient;
};

function isAxiosError(errorName: string | null) {
  return errorName != null && errorName === "AxiosError";
}

export function isResponseError(response: any) {
  return isAxiosError(response?.name);
}
