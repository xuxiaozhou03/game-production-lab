import { defineConfig, devices } from '@playwright/test';

const deployedBaseUrl = process.env.PLAYWRIGHT_BASE_URL;

export default defineConfig({
  timeout: 60_000,
  workers: process.env.CI ? 2 : undefined,
  testDir: './tests/e2e-production',
  fullyParallel: false,
  reporter: 'list',
  outputDir: 'test-results-production',
  use: {
    baseURL: deployedBaseUrl ?? 'http://127.0.0.1:4174/',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-pixel', use: { ...devices['Pixel 7'] } },
  ],
  ...(deployedBaseUrl ? {} : {
    webServer: {
      command: 'npm run build && npx vite preview --host 127.0.0.1 --port 4174 --strictPort',
      url: 'http://127.0.0.1:4174/',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  }),
});
