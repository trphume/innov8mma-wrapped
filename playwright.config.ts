import { defineConfig, devices } from '@playwright/test';
import { container } from './playwright.container.ts';

// Its own port, so that a page left open by `pnpm dev` is never tested by mistake.
const PORT = 4322;
const localUrl = `http://localhost:${PORT}/p/innov8mma-wrapped/`;
// The address of a site that is already online, with a slash at the end. Set RELEASE to its commit too.
const onlineUrl = process.env['SITE_URL'];
// GitHub sets this for E2E, so that it does not have to install the browsers.
const inContainer = process.env['CONTAINER'] === 'true';

/** Serves the built site, unless the tests open one that is already online. */
export const site = onlineUrl
  ? []
  : [
      {
        command: `astro preview --port ${PORT} --ignore-lock`,
        url: localUrl,
        reuseExistingServer: false,
        // Astro sends the server to the background when an agent starts it, and Playwright
        // would then think that it had stopped.
        env: { ASTRO_PREVIEW_BACKGROUND: '0' },
      },
    ];

/**
 * Opens the built site in `dist/`, or the one at `SITE_URL` if that is set.
 * `pnpm check:browser` builds it first.
 */
export default defineConfig({
  testDir: 'e2e',
  // These always need the container. See playwright.drawings.config.ts.
  testIgnore: ['drawings.spec.ts', 'saved-pictures.spec.ts'],
  fullyParallel: true,
  // A forgotten `test.only` would skip all other tests without a word.
  forbidOnly: Boolean(process.env['CI']),
  use: { baseURL: onlineUrl ?? localUrl, ...(inContainer && container.use) },
  projects: [
    { name: 'iPhone', use: devices['iPhone 17'] },
    { name: 'Android', use: devices['Pixel 10'] },
    { name: 'Desktop', use: devices['Desktop Chrome'] },
  ],
  webServer: inContainer ? [...site, container.webServer] : site,
});
