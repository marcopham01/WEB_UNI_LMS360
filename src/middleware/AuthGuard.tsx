// Import Dependencies
import { Navigate, useLocation, useOutlet } from "react-router";

// Local Imports
import { useAuthStore } from "@/stores/authStore";
import {
  CHANGE_PASSWORD_PATH,
  GHOST_ENTRY_PATH,
  REDIRECT_URL_KEY,
} from "@/constants/app";

// ----------------------------------------------------------------------

export default function AuthGuard() {
  const outlet = useOutlet();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated());
  const needsPasswordChange = useAuthStore((s) => s.needsPasswordChange());

  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to={`${GHOST_ENTRY_PATH}?${REDIRECT_URL_KEY}=${location.pathname}`}
        replace
      />
    );
  }

  // Accounts flagged for a forced password change cannot use any other page
  // until they change it.
  if (needsPasswordChange && location.pathname !== CHANGE_PASSWORD_PATH) {
    return <Navigate to={CHANGE_PASSWORD_PATH} replace />;
  }

  return <>{outlet}</>;
}
