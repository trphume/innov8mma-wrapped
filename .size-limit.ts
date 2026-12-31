import type { SizeLimitConfig } from 'size-limit';

/** What a phone may have to download, compressed. Measures the built site in `dist/`. */
export default [
  {
    // For now this is everything that is built, because the app starts on the landing page.
    name: 'Landing page, everything before the first view',
    path: ['dist/index.html', 'dist/_astro/**'],
    limit: '250 kB',
  },
  {
    // Astro writes the small scripts of a plain page into the page itself.
    name: 'Landing page with the scripts written in it',
    path: 'dist/index.html',
    limit: '20 kB',
  },
  {
    name: 'Rounds and card script',
    path: 'dist/_astro/*.js',
    limit: '150 kB',
  },
] satisfies SizeLimitConfig;
