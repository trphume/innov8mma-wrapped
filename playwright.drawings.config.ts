import { defineConfig, devices } from '@playwright/test';
import playwright from '@playwright/test/package.json' with { type: 'json' };
import config from './playwright.config.ts';

const PORT = 4323;

/**
 * Compares the drawings with their approved pictures. Every computer draws a little differently, so
 * the browser runs in Playwright's own container, which is the same on a Mac and on GitHub. The
 * tests and the site stay outside it. The site has to be built with GALLERY=true.
 */
export default defineConfig({
  ...config,
  testIgnore: [],
  testMatch: 'drawings.spec.ts',
  snapshotPathTemplate: 'e2e/approved/{arg}{ext}',
  // Only `--update-snapshots` makes approved pictures, also when one is missing.
  updateSnapshots: 'none',
  projects: [{ name: 'Drawings', use: { ...devices['Desktop Chrome'], deviceScaleFactor: 2 } }],
  use: {
    ...config.use,
    connectOptions: { wsEndpoint: `ws://127.0.0.1:${PORT}/`, exposeNetwork: '<loopback>' },
  },
  webServer: [
    ...[config.webServer ?? []].flat(),
    {
      name: 'Container',
      command: [
        'docker run --rm --init --ipc=host --platform=linux/arm64',
        `--publish=127.0.0.1:${PORT}:${PORT}`,
        // The installed Playwright, because the one outside and the one inside have to be the same.
        '--volume=./node_modules:/app/node_modules:ro --workdir=/app',
        `mcr.microsoft.com/playwright:v${playwright.version}-noble`,
        `node node_modules/@playwright/test/cli.js run-server --port=${PORT} --host=0.0.0.0`,
      ].join(' '),
      url: `http://127.0.0.1:${PORT}/`,
      reuseExistingServer: false,
      // The first time, Docker has to download the container.
      timeout: 5 * 60_000,
      // A container that is not asked to stop keeps running. This has to be SIGINT: while a browser is
      // still closing, Playwright ignores SIGTERM.
      gracefulShutdown: { signal: 'SIGINT', timeout: 10_000 },
    },
  ],
});
