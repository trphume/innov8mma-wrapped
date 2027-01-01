import react from '@astrojs/react';
import { defineConfig, envField } from 'astro/config';

export default defineConfig({
  // The app never sits at the root of its address. Links in the code start
  // with import.meta.env.BASE_URL, which always ends in a slash. It is written out again in
  // cloudflare.config.ts, playwright.config.ts, public/_headers and check-and-release.yml.
  base: '/p/innov8mma-wrapped',
  trailingSlash: 'always',
  integrations: [react()],
  env: {
    schema: {
      // The commit, when GitHub builds the site. A release has no other name.
      RELEASE: envField.string({ context: 'client', access: 'public', default: 'local' }),
    },
  },
});
