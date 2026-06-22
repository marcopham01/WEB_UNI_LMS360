import { Toaster } from "sonner";
import { HelmetProvider } from "react-helmet-async";
import { RouterProvider } from "react-router";
import { Provider } from "react-redux";
import { GoogleOAuthProvider } from "@react-oauth/google";

import router from "@/app/router/router";
import { AuthInitGate } from "@/app/auth/Provider";
import { BreakpointProvider } from "@/app/contexts/breakpoint/Provider";
import { LocaleProvider } from "@/app/contexts/locale/Provider";
import { SidebarProvider } from "@/app/contexts/sidebar/Provider";
import { ThemeProvider } from "@/app/contexts/theme/Provider";
import CoursesProvider from "@/app/contexts/course/Provider";
import { store } from "@/stores/redux";
import ProviderClient from "@/provider";

function App() {
  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID ?? "493405040006-8nl7jf7a3alig5g36mkhmd8omrb4orst.apps.googleusercontent.com"}>
      <HelmetProvider>
        <Provider store={store}>
          <ProviderClient>
            <AuthInitGate>
              <CoursesProvider>
                <ThemeProvider>
                  <LocaleProvider>
                    <BreakpointProvider>
                      <SidebarProvider>
                        <RouterProvider router={router} />
                      </SidebarProvider>
                    </BreakpointProvider>
                  </LocaleProvider>
                </ThemeProvider>
              </CoursesProvider>
            </AuthInitGate>
          </ProviderClient>
        </Provider>
      </HelmetProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
