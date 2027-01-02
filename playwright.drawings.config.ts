import { defineConfig, devices } from '@playwright/test';
import config, { site } from './playwright.config.ts';
import { container } from './playwright.container.ts';

/**
 * Compares the drawings with their approved pictures. Every computer draws a little differently, so
 * the browser always runs in the container, which is the same on a Mac and on GitHub. The site has to
 * be built with GALLERY=true.
 */
export default defineConfig({
  ...config,
  testIgnore: [],
  testMatch: 'drawings.spec.ts',
  // Only `--update-snapshots` makes approved pictures, also when one is missing.
  updateSnapshots: 'none',
  projects: [{ name: 'Drawings', use: { ...devices['Desktop Chrome'], deviceScaleFactor: 2 } }],
  use: { ...config.use, ...container.use },
  webServer: [...site, container.webServer],
});
