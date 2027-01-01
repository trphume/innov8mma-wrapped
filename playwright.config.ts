import { defineConfig, devices } from '@playwright/test';

// Its own port, so that a page left open by `pnpm dev` is never tested by mistake.
const PORT = 4322;
const local = `http://localhost:${PORT}/p/innov8mma-wrapped/`;

/**
 * Opens the built site in `dist/`. `pnpm check:browser` builds it first.
 * With `SITE_URL`, opens a site that is already online instead. It ends in a slash.
 */
const online = process.env['SITE_URL'];

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  // A forgotten `test.only` would skip all other tests without a word.
  forbidOnly: Boolean(process.env['CI']),
  use: { baseURL: online ?? local },
  projects: [
    { name: 'iPhone', use: devices['iPhone 17'] },
    { name: 'Android', use: devices['Pixel 10'] },
    { name: 'Desktop', use: devices['Desktop Chrome'] },
  ],
  ...(!online && {
    webServer: {
      command: `astro preview --port ${PORT} --ignore-lock`,
      url: local,
      reuseExistingServer: false,
      // Astro sends the server to the background when an agent starts it, and Playwright
      // would then think that it had stopped.
      env: { ASTRO_PREVIEW_BACKGROUND: '0' },
    },
  }),
});
