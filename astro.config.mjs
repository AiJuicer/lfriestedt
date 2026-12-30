import { defineConfig } from 'astro/config';

// The site lives at https://aijuicer.github.io/lfriestedt/
// With a custom domain, or a repo named <account>.github.io, change `site` and delete `base`.
export default defineConfig({
  site: 'https://aijuicer.github.io',
  base: '/lfriestedt',
  // The CSS is tiny, so ship it inside the page instead of as a blocking request.
  build: { inlineStylesheets: 'always' },
});
