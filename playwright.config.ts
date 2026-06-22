import { defineConfig, devices } from "@playwright/test";

/**
 * Playwright E2E config — luồng Super Admin (SaaS multi-tenant).
 *
 * Yêu cầu CHẠY TRƯỚC:
 *   - Backend API (make server) + SSH tunnel tới DB VPS đang chạy.
 *   - Frontend dev server: pnpm dev (http://localhost:3000).
 *   - Biến môi trường E2E_PASSWORD = mật khẩu super_admin
 *     (E2E_USERNAME mặc định "superadmin").
 *
 * Ví dụ: E2E_PASSWORD='***' pnpm test:e2e
 */
export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: process.env.E2E_BASE_URL || "http://localhost:3000",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  ],
});
