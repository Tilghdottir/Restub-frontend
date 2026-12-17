import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3011",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: [
    {
      command: "node tests/e2e/mock-auth-server.mjs",
      url: "http://127.0.0.1:3012/health",
      reuseExistingServer: false,
      timeout: 30_000,
    },
    {
      command:
        "NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:3012/api PORT=3011 pnpm dev",
      url: "http://localhost:3011",
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
})
