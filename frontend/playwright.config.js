import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 2,
  timeout: 30000,
  expect: { timeout: 7000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:4174',
    channel: process.env.E2E_BROWSER_CHANNEL || 'chrome',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1600, height: 1000 } } },
    { name: 'laptop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'tablet', use: { viewport: { width: 820, height: 1180 }, hasTouch: true } },
    {
      name: 'mobile',
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],
  webServer: [
    {
      command: 'npm.cmd run preview -- --port 4174',
      url: 'http://localhost:4174',
      reuseExistingServer: false,
      timeout: 30000,
    },
    {
      command:
        'powershell.exe -NoProfile -ExecutionPolicy Bypass -File ../scripts/Start-E2EBackend.ps1',
      stdout: 'pipe',
      url: 'http://localhost:5081/api/health',
      reuseExistingServer: false,
      timeout: 30000,
    },
    ...(process.env.E2E_WITH_AI === '1'
      ? [
          {
            command:
              'powershell.exe -NoProfile -ExecutionPolicy Bypass -File ../scripts/Start-AiService.ps1 -NoReload',
            url: 'http://localhost:8000/health',
            reuseExistingServer: true,
            timeout: 30000,
            stdout: 'pipe',
          },
        ]
      : []),
  ],
})
