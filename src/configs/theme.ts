import {
  DarkColor,
  LightColor,
  PrimaryColor,
  ThemeConfig,
} from "./@types/theme";
import { colors } from "@/constants/colors";

const DEFAULT_DARK_COLOR: DarkColor = "cinder";
const DEFAULT_LIGHT_COLOR: LightColor = "slate";
const DEFAULT_PRIMARY_COLOR: PrimaryColor = "crimson";

// Default theme configuration
export const defaultTheme: ThemeConfig = {
  themeMode: "system",
  isMonochrome: false,
  themeLayout: "sideblock",
  cardSkin: "shadow",

  darkColorScheme: {
    name: DEFAULT_DARK_COLOR,
    ...colors[DEFAULT_DARK_COLOR],
  },

  lightColorScheme: {
    name: DEFAULT_LIGHT_COLOR,
    ...colors[DEFAULT_LIGHT_COLOR],
  },

  primaryColorScheme: {
    name: DEFAULT_PRIMARY_COLOR,
    ...colors[DEFAULT_PRIMARY_COLOR],
  },

  notification: {
    isExpanded: true,
    position: "top-right",
    visibleToasts: 3,
  },
};
