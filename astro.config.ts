import sitemap from '@astrojs/sitemap';
import mermaidKit from '@merfolk-js/astro-mermaid-kit';
import { definePalette } from '@merfolk-js/astro-mermaid-kit/palettes';
import { defineConfig } from 'astro/config';

// The diagram colours: the kit's rose-teal preset, with `page` set to the brand's page colour in
// each mode (`--mf-bg` in src/styles/tokens.css). `page` colours pie slice gaps and git labels.
const palette = definePalette({
  preset: 'rose-teal',
  light: { page: '#ffffff' },
  dark: { page: '#14161f' },
});

export default defineConfig({
  site: 'https://merfolk.jasonworden.com',
  // Astro 7's default ('jsx') drops whitespace at line breaks, which joins words in .astro prose.
  compressHTML: true,
  // Plain pages, each a folder with an index.html, so every URL ends in a slash. The Worker's
  // assets serve them the same way, with no redirect.
  trailingSlash: 'ignore',
  integrations: [
    sitemap(),
    mermaidKit({
      palette,
      // BaseLayout sets data-theme on <html> from the system setting; tokens.css reads it too.
      darkSelector: "html[data-theme='dark']",
    }),
  ],
});
