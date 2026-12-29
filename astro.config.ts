import react from '@astrojs/react';
import { defineConfig } from 'astro/config';

export default defineConfig({
  // The app never sits at the root of its address. Links in the code start
  // with import.meta.env.BASE_URL, which always ends in a slash.
  base: '/p/innov8mma-wrapped',
  trailingSlash: 'always',
  integrations: [react()],
});
