import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  testMatch: 'agents.spec.js',
  fullyParallel: false,
  workers: 1,
  timeout: 600000,
  expect: { timeout: 30000 },
  reporter: [
    ['list'],
    ['html', { outputFolder: 'artifacts/milestone-9/playwright-report', open: 'never' }],
  ],
  outputDir: 'artifacts/milestone-9/test-results',
  use: {
    baseURL: 'http://localhost:5174',
    channel: process.env.E2E_BROWSER_CHANNEL || 'chrome',
    actionTimeout: 30000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1600, height: 1000 } } },
    {
      name: 'mobile',
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],
})
