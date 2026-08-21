// Seeded by shipwright-forge chart (e2e scaffold). Extend it; never weaken it.
// E2E_BASE_URL points at the running app; E2E_WEB_COMMAND (optional) lets
// Playwright boot it. Specs run against the real app — a mocked backend is a
// gate defect, not a convenience.
import { defineConfig } from "@playwright/test";

const baseURL = process.env.E2E_BASE_URL || "http://localhost:3000";

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  retries: 0,
  use: { baseURL, trace: "retain-on-failure" },
  ...(process.env.E2E_WEB_COMMAND
    ? {
        webServer: {
          command: process.env.E2E_WEB_COMMAND,
          url: baseURL,
          reuseExistingServer: true,
          timeout: 120_000,
        },
      }
    : {}),
});
