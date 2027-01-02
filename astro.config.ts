import react from '@astrojs/react';
import type { AstroIntegration } from 'astro';
import { defineConfig, envField, fontProviders } from 'astro/config';

// From the installed @fontsource packages, which Astro finds by the name of the font. Nothing is
// downloaded during a build.
const provider = fontProviders.npm({ remote: false });
const subsets: ['latin', 'thai'] = ['latin', 'thai'];

const kanit = {
  provider,
  subsets,
  name: 'Kanit',
  cssVariable: '--font-kanit',
  weights: [900],
  styles: ['italic' as const],
};
const notoSansThai = {
  provider,
  subsets,
  name: 'Noto Sans Thai',
  cssVariable: '--font-noto-sans-thai',
  weights: [700],
  styles: ['normal' as const],
};

/**
 * Pages that help to build the app: the gallery, which shows every drawing at a fixed moment, and the
 * trial page, which shows what real phones can do. They are there in development, and in a build that
 * asks for them with GALLERY=true, which the one that goes live does not.
 */
const previewPages: AstroIntegration = {
  name: 'preview-pages',
  hooks: {
    'astro:config:setup': ({ command, injectRoute, updateConfig }) => {
      // Only a build goes live. Everything else may have them, and the type check needs the fonts.
      if (command === 'build' && process.env['GALLERY'] !== 'true') return;
      injectRoute({ pattern: '/gallery', entrypoint: './src/gallery/index.astro' });
      injectRoute({
        pattern: '/gallery/[drawing]/[member]',
        entrypoint: './src/gallery/drawing.astro',
      });
      injectRoute({ pattern: '/trial', entrypoint: './src/trial/index.astro' });
      // Every build has all fonts that are named in the config, also those that no page uses. So they
      // are only named here until a page of the live site needs them.
      updateConfig({ fonts: [kanit, notoSansThai] });
    },
  },
};

export default defineConfig({
  // The app never sits at the root of its address. Links in the code start
  // with import.meta.env.BASE_URL, which always ends in a slash. It is written out again in
  // cloudflare.config.ts, playwright.config.ts, public/_headers and check-and-release.yml.
  base: '/p/innov8mma-wrapped',
  trailingSlash: 'always',
  integrations: [react(), previewPages],
  env: {
    schema: {
      // The commit, when GitHub builds the site. A release has no other name.
      RELEASE: envField.string({ context: 'client', access: 'public', default: 'local' }),
    },
  },
});
