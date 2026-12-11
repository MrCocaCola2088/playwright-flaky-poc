import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1, // Smart retry baseline for flaky detection
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html'],
    ['list'],
    // Optional: custom reporter can quarantine after N failures
  ],
  use: {
    baseURL: process.env.BASE_URL || 'https://demo.humanevolution.online',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  // Quarantine pattern: mark known flaky tests with test.fixme or annotations
  // and filter them in CI via grepInvert: /@flaky|@quarantine/
});
