import "styled-components";

declare module "styled-components" {
  export interface DefaultTheme {
    mode: "light" | "dark";
    colors: {
      primary: Record<string, string | number>;
      light: Record<string, string | number>;
      dark: Record<string, string | number>;
    };
  }
}
