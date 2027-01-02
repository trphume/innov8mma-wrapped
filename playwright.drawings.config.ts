import { defineConfig, devices } from '@playwright/test';
import config, { site } from './playwright.config.ts';
import { container } from './playwright.container.ts';

/**
 * Compares the drawings, and the pictures that a member can save, with their approved pictures. Every
 * computer draws a little differently, so the browser always runs in the container, which is the same
 * on a Mac and on GitHub. The site has to be built with GALLERY=true.
 */
export default defineConfig({
  ...config,
  testIgnore: [],
  // Only `--update-snapshots` makes approved pictures, also when one is missing.
  updateSnapshots: 'none',
  projects: [
    {
      name: 'Drawings',
      testMatch: 'drawings.spec.ts',
      use: { ...devices['Desktop Chrome'], deviceScaleFactor: 2 },
    },
    // Not the phones of playwright.config.ts: the size of a saved picture never depends on the screen.
    {
      name: 'Saved in Chromium',
      testMatch: 'saved-pictures.spec.ts',
      use: devices['Desktop Chrome'],
    },
    {
      name: 'Saved in WebKit',
      testMatch: 'saved-pictures.spec.ts',
      use: devices['Desktop Safari'],
    },
  ],
  use: { ...config.use, ...container.use },
  webServer: [...site, container.webServer],
});
