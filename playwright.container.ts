import playwright from '@playwright/test/package.json' with { type: 'json' };

const PORT = 4323;

/**
 * Playwright's own container, with every browser and all that they need. Only the browsers run in
 * it. The tests and the site stay outside.
 */
export const container = {
  use: {
    connectOptions: { wsEndpoint: `ws://127.0.0.1:${PORT}/`, exposeNetwork: '<loopback>' },
  },
  webServer: {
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
    gracefulShutdown: { signal: 'SIGINT' as const, timeout: 10_000 },
  },
};
