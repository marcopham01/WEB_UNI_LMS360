import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { User } from "@/apis";
import { ACCOUNT_PROGRESS_NORMAL } from "@/constants/app";

// A session is only valid while its JWT hasn't expired. Decoded inline (rather
// than importing apiUtils) to avoid a circular import — apiUtils already imports
// this store. An unparseable / exp-less token counts as invalid.
function isTokenValid(token: string | null): boolean {
  if (!token) return false;
  try {
    const part = token.split(".")[1];
    if (!part) return false;
    const payload = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload.exp === "number" && payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

export interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: User | null;
  isAuthenticated: () => boolean;
  // `refreshToken` is optional: when provided (login / token issue points) it is
  // stored; when omitted (e.g. a getUserInfo refresh that re-asserts the same
  // user) the existing refreshToken is preserved instead of being clobbered.
  login: (user: User, token?: string, refreshToken?: string) => void;
  // Used by the transparent-refresh path to swap both tokens after rotation.
  setTokens: (accessToken: string, refreshToken: string) => void;
  logout: () => void;
  isAccountSchool: () => boolean;
  isAccountTeacher: () => boolean;
  // true when the logged-in account must change its password before using the
  // app (BE forces this via update_progress != AccountProgressNormal).
  needsPasswordChange: () => boolean;
  isAccountSuperAdmin: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      refreshToken: null,
      user: null,
      isAuthenticated: () => isTokenValid(get().token),
      login: (user: User, token?: string, refreshToken?: string) =>
        set({
          token: token || null,
          user,
          // Preserve the existing refresh token when the caller doesn't supply
          // one (e.g. a getUserInfo re-assertion that has no refresh token).
          ...(refreshToken !== undefined ? { refreshToken } : {}),
        }),
      setTokens: (accessToken: string, refreshToken: string) =>
        set({ token: accessToken, refreshToken }),
      logout: () => set({ token: null, refreshToken: null, user: null }),
      isAccountSchool: () => !!get().user?.roles["school"],
      isAccountTeacher: () => !!get().user?.roles["teacher"],
      needsPasswordChange: () => {
        const u = get().user;
        return (
          !!u &&
          typeof u.update_progress === "number" &&
          u.update_progress !== ACCOUNT_PROGRESS_NORMAL
        );
      },
      isAccountSuperAdmin: () => !!get().user?.roles["super_admin"],
    }),
    {
      name: "td_au",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
