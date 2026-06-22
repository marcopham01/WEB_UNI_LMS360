/// <reference types="vitest" />
import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    css: true,
    reporters: ["verbose"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      exclude: [
        "node_modules/",
        "src/test/",
        "src/**/*.stories.tsx",
        "src/**/*.d.ts",
        "src/routeTree.gen.ts",
        "src/vite-env.d.ts",
        "src/styled-components.d.ts",
        "build/",
        "dist/",
        ".storybook/",
        "storybook-static/",
        "**/*.config.js",
        "**/*.config.ts",
      ],
    },
    // Mock environment variables
    env: {
      NODE_ENV: "test",
      VITE_API_BASE_URL: "http://localhost:3000",
      VITE_ENABLE_MOCK_API: "true",
      VITE_ENABLE_DEVTOOLS: "false",
    },
    // Test file patterns
    include: [
      "src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}",
      "src/**/__tests__/**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx}",
    ],
    exclude: [
      "node_modules",
      "dist",
      "build",
      ".idea",
      ".git",
      ".cache",
      "src/routeTree.gen.ts",
    ],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      assets: path.resolve(__dirname, "./src/assets"),
      pages: path.resolve(__dirname, "./src/pages"),
      routes: path.resolve(__dirname, "./src/routes"),
      components: path.resolve(__dirname, "./src/components"),
      themes: path.resolve(__dirname, "./src/themes"),
      stores: path.resolve(__dirname, "./src/stores"),
      utils: path.resolve(__dirname, "./src/utils"),
      services: path.resolve(__dirname, "./src/services"),
      constants: path.resolve(__dirname, "./src/constants"),
      apis: path.resolve(__dirname, "./src/apis"),
      hooks: path.resolve(__dirname, "./src/hooks"),
    },
  },
});
