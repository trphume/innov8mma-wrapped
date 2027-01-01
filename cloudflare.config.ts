import { defineConfig } from 'cf/config';

// The app's Worker at Cloudflare. It has no code of its own and only serves the built site.
export default defineConfig({
  worker: {
    name: 'innov8mma-wrapped',
    compatibilityDate: '2026-12-30',
    // The same as `base` in astro.config.ts.
    assets: { basePath: '/p/innov8mma-wrapped' },
  },
});
