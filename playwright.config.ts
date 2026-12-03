import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const baseURL = process.env.E2E_BASE_URL || "http://127.0.0.1:3100";
export default defineConfig({
  testDir: "./tests",
  testMatch: "*.spec.ts",
  timeout: 85_000,
  use: { baseURL, browserName: "chromium", trace: "retain-on-failure" },
  webServer: process.env.E2E_BASE_URL ? undefined : {
    command: "npm run start -- --hostname 127.0.0.1 --port 3100",
    url: baseURL, reuseExistingServer: false,
  },
});
