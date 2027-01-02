import react from '@astrojs/react';
import type { AstroIntegration } from 'astro';
import { defineConfig, envField } from 'astro/config';

/**
 * Shows every drawing at a fixed moment. It is there in development, and in a build that asks for it
 * with GALLERY=true, which the one that goes live does not.
 */
const gallery: AstroIntegration = {
  name: 'gallery',
  hooks: {
    'astro:config:setup': ({ command, injectRoute }) => {
      if (command !== 'dev' && process.env['GALLERY'] !== 'true') return;
      injectRoute({ pattern: '/gallery', entrypoint: './src/gallery/index.astro' });
      injectRoute({
        pattern: '/gallery/[drawing]/[member]',
        entrypoint: './src/gallery/drawing.astro',
      });
    },
  },
};

export default defineConfig({
  // The app never sits at the root of its address. Links in the code start
  // with import.meta.env.BASE_URL, which always ends in a slash. It is written out again in
  // cloudflare.config.ts, playwright.config.ts, public/_headers and check-and-release.yml.
  base: '/p/innov8mma-wrapped',
  trailingSlash: 'always',
  integrations: [react(), gallery],
  env: {
    schema: {
      // The commit, when GitHub builds the site. A release has no other name.
      RELEASE: envField.string({ context: 'client', access: 'public', default: 'local' }),
    },
  },
});
