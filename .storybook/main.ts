import type { StorybookConfig } from "@storybook/react-vite";
import svgr from "vite-plugin-svgr";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    // '@storybook/addon-interactions',
    "@storybook/addon-themes",
    "@storybook/addon-styling-webpack",
  ],
  docs: {
    autodocs: true,
  },
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  viteFinal: async (config) => {
    // Ensure SVGR transforms `*.svg?react` in Storybook as well
    // Put SVGR before react plugin for proper transform ordering
    const existing = config.plugins ?? [];
    const withoutSvgr = existing.filter(
      (p) => !(p && (p as any).name === "vite-plugin-svgr"),
    );
    config.plugins = [
      svgr({
        svgrOptions: {
          exportType: "default",
          svgo: false,
          ref: true,
          titleProp: true,
        },
        include: "**/*.svg",
      }),
      ...withoutSvgr,
    ];
    return config;
  },
  // Use default mdx indexer via addon-docs
};
export default config;
