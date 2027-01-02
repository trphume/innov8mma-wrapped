import type { SizeLimitConfig } from 'size-limit';

/**
 * What a phone may have to download, compressed. Measures the built site in `dist/`.
 *
 * Fonts may take 60 kB per language. They get their line here together with the first font in the live
 * site, because a path without files is an error.
 *
 * A build with GALLERY=true also counts the scripts, fonts and example file of the trial page.
 */
export default [
  {
    // For now this is everything that is built, because the app starts on the landing page.
    name: 'Landing page, everything before the first view',
    path: ['dist/index.html', 'dist/_astro/**'],
    limit: '250 kB',
  },
  {
    // Astro writes small scripts into the page itself. One that gets its own file in `_astro` has to
    // be added here, and taken out of the line below.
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
