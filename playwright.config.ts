import { defineConfig, devices } from '@playwright/test';

// E2E_BASE_URL vise le site publié ; sans elle, les tests servent le build local.
const publishedUrl = process.env['E2E_BASE_URL'];
const localUrl = 'http://127.0.0.1:4173/pixel_perfect_site/';

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env['CI'],
  // Une publication met parfois quelques secondes à se propager.
  retries: publishedUrl ? 3 : 0,
  use: { baseURL: publishedUrl ?? localUrl, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: publishedUrl
    ? undefined
    : {
        command: 'node e2e/serve-pages.mjs',
        url: localUrl,
        reuseExistingServer: !process.env['CI'],
      },
});
