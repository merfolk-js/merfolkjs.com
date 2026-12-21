import sitemap from '@astrojs/sitemap';
import mermaidKit from '@merfolk-js/astro-mermaid-kit';
import { definePalette } from '@merfolk-js/astro-mermaid-kit/palettes';
import { defineConfig } from 'astro/config';
import browserslist from 'browserslist';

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
  vite: {
    build: {
      // The browser support target (`browserslist` in package.json): what Vite lowers and prefixes
      // CSS for (cssTarget follows it), and lowers the code written in `<script>` blocks to. Modules
      // those scripts import are built for esnext whatever this says. See
      // docs/browser-support.md.
      target: viteTargets(browserslist()),
    },
  },
});

// Browserslist names browsers `safari 26.2`; Vite wants `safari26.2`, the oldest version of each
// browser it knows. Android Chrome and Firefox are left out: their desktop versions cover them.
function viteTargets(browsers: string[]) {
  const names: Record<string, string> = {
    chrome: 'chrome',
    edge: 'edge',
    firefox: 'firefox',
    safari: 'safari',
    ios_saf: 'ios',
  };
  const oldest = new Map<string, string>();
  for (const entry of browsers) {
    // A range such as `ios_saf 26.6-26.7` starts at its first version.
    const [, browser = '', version = ''] = /^(\S+) ([\d.]+)/.exec(entry) ?? [];
    const name = names[browser];
    if (!name) continue;
    const current = oldest.get(name);
    if (!current || version.localeCompare(current, 'en', { numeric: true }) < 0) {
      oldest.set(name, version);
    }
  }
  return [...oldest].map(([name, version]) => `${name}${version}`);
}
