/**
 * Spread onto a link to another site or another merfolkjs.com subdomain, so it opens in a new tab
 * and the reader keeps this page. Links within this site stay in the same tab.
 */
export const newTab = { target: '_blank', rel: 'noopener' } as const;

export const site = {
  name: 'merfolk-js',
  title: 'merfolk-js: tools for Mermaid diagrams',
  description:
    'merfolk-js makes small, open-source tools for Mermaid diagrams: a click-to-zoom lightbox, an Astro integration, and Astro and Starlight starters.',
  github: 'https://github.com/merfolk-js',
  /** Who makes merfolk-js, credited in the footer. */
  author: { name: 'Jason Worden', href: 'https://jasonworden.com/' },
  npm: 'https://www.npmjs.com/org/merfolk-js',
  ogImage: { path: '/og-card.png', width: 1200, height: 630, alt: 'The merfolk-js logo' },
  /** The sibling project, with its own name and site. */
  mermaidLint: {
    name: 'mermaid-lint',
    href: 'https://mermaidlint.com/',
    repo: 'https://github.com/jasonworden/mermaid-lint',
    /** Its npm org: the CLI, editor, Prettier, markdownlint and AI tool packages. */
    npm: 'https://www.npmjs.com/org/mermaid-lint',
    llms: 'https://mermaidlint.com/llms.txt',
    summary:
      'A linter and formatter for Mermaid. It catches diagrams that parse but render wrong, in the CLI, your editor, Prettier, markdownlint and AI tools.',
  },
  /** The footer's "Built with" line: what this site is made with. */
  builtWith: [
    { name: 'Astro', href: 'https://astro.build' },
    { name: 'Mermaid', href: 'https://mermaid.js.org' },
    { name: 'astro-mermaid-kit', href: 'https://merfolk-astro.jasonworden.com' },
    { name: 'mermaid-lightbox', href: 'https://merfolk-mermaid-lightbox.jasonworden.com' },
  ],
};
