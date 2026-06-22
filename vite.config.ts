import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react-swc";
import svgr from "vite-plugin-svgr";
import { defineConfig, loadEnv } from "vite";

const envDir = path.resolve(__dirname, "env");

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, envDir, "");
  const apiDomain = env.VITE_API_DOMAIN || "http://localhost:8100";
  const h5pDomain = env.VITE_DOMAIN_H5P_API || "https://test.lms360.vn";

  console.log(`\n[vite] Mode : ${mode}`);
  console.log(`[vite] API  : ${apiDomain}`);
  console.log(`[vite] H5P  : ${h5pDomain}\n`);

  return {
    envDir,
    plugins: [
      // SVGR must run before React so `*.svg?react` is transformed to a component
      svgr({
        // Only transform when query includes ?react
        svgrOptions: {
          exportType: "default",
          svgo: false,
          ref: true,
          titleProp: true,
        },
        include: "**/*.svg?react",
      }),
      react(),
      tailwindcss(),
    ],
    server: {
      port: 3000,
      open: true,
      proxy: {
        // Proxy /h5p tới máy chủ nội dung H5P (giống setupProxy của
        // web.khaothionline.act.vn). Local dev trỏ về H5P-Nodejs-library:8080.
        "/h5p": {
          target: h5pDomain,
          changeOrigin: true,
          secure: false, // cho phép proxy HTTPS có cert tự ký
        },
      },
    },
    build: {
      outDir: "build",
      rollupOptions: {
        output: {
          manualChunks: (id) => {
            if (id.includes("node_modules")) {
              if (id.includes("dayjs")) {
                return "vendor_dayjs";
              }
              if (id.includes("react-dom")) {
                return "vendor_react_dom";
              }
              if (id.includes("react")) {
                return "vendor_react";
              }
              if (id.includes("lodash")) {
                return "vendor_lodash";
              }
              return "vendor";
            }
            return null;
          },
        },
      },
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
      },
    },
  };
});
