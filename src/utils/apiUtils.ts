import { isString } from "@/utils/stringUtils";
import { useAuthStore } from "@/stores/authStore";

export const getAccessToken = () => {
  return useAuthStore.getState().token;
};

export const USER_ID_KEY = "u_id";

export const getUserId = () => {
  return localStorage.getItem(USER_ID_KEY);
};

export const logout = () => {
  localStorage.clear();
  useAuthStore.getState().logout();
  return;
};

const getTokenPayload = (token: string) => {
  const base64Url = token.split(".")[1];
  const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  const jsonPayload = JSON.parse(atob(base64));

  return jsonPayload;
};

/**
 * @description Return expire time in milliseconds or null
 * @returns {number | null}
 */
export const getExpireTime = (token?: string | null) => {
  const _token = token ?? getAccessToken();
  if (!isString(_token)) {
    return null;
  }

  const payload = getTokenPayload(_token);
  return payload.exp ? payload.exp * 1000 : null;
};

export const isExpiredToken = (token?: string | null) => {
  const expireTime = getExpireTime(token);
  if (expireTime == null) {
    return true;
  }

  const expiresTime = new Date(expireTime);
  const today = new Date();
  return expiresTime <= today;
};

export function setCookie(name: string, value: string, days: number) {
  let expires = "";
  if (days) {
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    expires = "; expires=" + date.toUTCString();
  }
  document.cookie = name + "=" + (value || "") + expires + "; path=/";
}

export const getCookie = (name: string) => {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift();
  return null;
};

export const deleteCookie = (name: string) => {
  document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
};

export const API_BATCH_SIZE = 3;
export const API_BATCH_DELAY = 100;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function processBatchesWithDelay(batches: any[]) {
  for (const batch of batches) {
    await Promise.all(batch.map((promiseFn: any) => promiseFn()));
    await delay(API_BATCH_DELAY);
  }
}

export function urlWithParams(url: string, params: Record<string, string>) {
  let newUrl;

  try {
    newUrl = new URL(url);
  } catch (e) {
    console.error(e);
    newUrl = new URL(url, window.location.origin);
  }

  if (params) {
    const search = new URLSearchParams();
    Object.keys(params)
      .filter((key) => params[key] != null)
      .forEach((key) => search.append(key, params[key]));

    newUrl.search = search.toString();
  }

  return newUrl;
}
