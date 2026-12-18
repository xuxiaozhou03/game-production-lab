import { defineConfig, devices } from '@playwright/test';

const deployedBaseUrl = process.env.PLAYWRIGHT_BASE_URL;

export default defineConfig({
  timeout: 90_000,
  workers: process.env.CI ? 2 : undefined,
  testDir: './tests/e2e-production',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: deployedBaseUrl ?? 'http://127.0.0.1:4173/',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  // Live Pages checks are reserved for the manually dispatched production workflow.
  ...(deployedBaseUrl ? {} : { testIgnore: ['**/live-experience.spec.ts'] }),
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-pixel', use: { ...devices['Pixel 7'] } },
  ],
  ...(deployedBaseUrl ? {} : {
    webServer: {
      command: 'npm run build && npx vite preview --host 127.0.0.1 --port 4173 --strictPort',
      url: 'http://127.0.0.1:4173/',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  }),
});
