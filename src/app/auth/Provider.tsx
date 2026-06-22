// Import Dependencies
import { ReactNode, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

// Local Imports
import { useAuthStore } from "@/stores/authStore";
import { AuthApi } from "@/apis/modules/auth";
import { ERROR_CODES } from "@/apis/base/errorCodes";
import { isExpiredToken, logout as hardLogout } from "@/utils/apiUtils";
import { SplashScreen } from "@/components/template/SplashScreen";

// ----------------------------------------------------------------------

export function AuthInitGate({ children }: { children: ReactNode }) {
  const {
    token,
    user,
    login: storeLogin,
    logout: storeLogout,
  } = useAuthStore();

  useEffect(() => {
    if (token && isExpiredToken(token)) {
      hardLogout();
      storeLogout();
    }
  }, [token, storeLogout]);

  const userId = user?.id;

  // Always refresh from the server so a stale persisted user (e.g. an old
  // update_progress flag) self-heals. /user_infos is the source of truth: a
  // success means the account is normal; a `required_change_password` error
  // means it must change its password (handled below — we keep the session and
  // let the guards route to the change-password screen instead of logging out).
  const { isFetching, isError, error } = useQuery({
    queryKey: ["auth", "userInfo", userId],
    queryFn: async () => {
      if (!token) return null;
      if (!userId) throw new Error("Missing user id");
      const res = await AuthApi.getUserInfo({ userId });
      const payload: any = res as any;
      const nextUser = payload?.data?.user ?? payload?.user;
      if (!nextUser) throw new Error("Invalid user info response");
      storeLogin(nextUser, token);
      return nextUser;
    },
    // Don't probe with an expired token — the effect above clears it and we'd
    // otherwise spam "token expired" / "verify account" toasts on the login page.
    enabled: Boolean(token) && !isExpiredToken(token),
    staleTime: 1000 * 60 * 60 * 24, // 24 hours
    refetchOnMount: "always",
    refetchOnReconnect: true,
    retry: 0,
  });

  useEffect(() => {
    if (!isError) return;
    const code = (error as any)?.response?.data?.errors?.[0]?.code;
    // Keep the session for accounts that merely need a password change.
    if (code === ERROR_CODES.REQUIRED_CHANGE_PASSWORD) return;
    hardLogout();
    storeLogout();
  }, [isError, error, storeLogout]);

  if (token && isFetching) {
    return <SplashScreen />;
  }

  return <>{children}</>;
}
