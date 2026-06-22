import type { Preview } from "@storybook/react";

import React from "react";
import "../src/styles/index.css";
import { QueryClientProvider } from "@tanstack/react-query";
import { AuthInitGate } from "../src/app/auth/Provider";
import persitQueryClient from "../src/utils/persitQueryClient";
import { ThemeProvider } from "../src/app/contexts/theme/Provider";
import { BreakpointProvider } from "../src/app/contexts/breakpoint/Provider";
import { SidebarProvider } from "../src/app/contexts/sidebar/Provider";
import { LocaleProvider } from "../src/app/contexts/locale/Provider";
import { GlobalStyles } from "./GlobalStyles";

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },

  decorators: [
    (Story) => {
      return (
        <QueryClientProvider client={persitQueryClient}>
          <ThemeProvider>
            <LocaleProvider>
              <BreakpointProvider>
                <SidebarProvider>
                  <AuthInitGate>
                    <GlobalStyles />
                    <Story />
                  </AuthInitGate>
                </SidebarProvider>
              </BreakpointProvider>
            </LocaleProvider>
          </ThemeProvider>
        </QueryClientProvider>
      );
    },
  ],
};

export default preview;
