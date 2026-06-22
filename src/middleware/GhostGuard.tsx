// Import Dependencies
import { Navigate, useOutlet } from "react-router";

// Local Imports
import { useAuthStore } from "@/stores/authStore";
import {
  CHANGE_PASSWORD_PATH,
  HOME_PATH,
  REDIRECT_URL_KEY,
} from "@/constants/app";

// ----------------------------------------------------------------------

export default function GhostGuard() {
  const outlet = useOutlet();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated());
  const needsPasswordChange = useAuthStore((s) => s.needsPasswordChange());

  const url = new URLSearchParams(window.location.search).get(REDIRECT_URL_KEY);

  if (isAuthenticated) {
    // A freshly-authenticated account that must change its password is sent to
    // the change-password screen instead of into the app.
    if (needsPasswordChange) {
      return <Navigate to={CHANGE_PASSWORD_PATH} replace />;
    }
    if (url && url !== "" && url !== "null" && url !== "undefined") {
      return <Navigate to={url} replace />;
    }
    return <Navigate to={HOME_PATH} replace />;
  }

  return <>{outlet}</>;
}
