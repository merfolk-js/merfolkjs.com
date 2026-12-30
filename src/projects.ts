/** One card on the home page. */
export interface Project {
  /** The name as written, hyphens included: BrandName draws each hyphen as an edge. */
  name: string;
  /** A package to install, or a template to start a site from. Each kind has its own section. */
  kind: 'package' | 'starter';
  /** The npm package, if it is published. */
  pkg?: string;
  summary: string;
  /** Where the card links: the project's docs or demo. */
  home: { href: string; label: string };
  repo: string;
  /** The project site's own llms.txt, if it has one. Listed in this site's llms.txt. */
  llms?: string;
}

export const projects: Project[] = [
  {
    name: 'astro-mermaid-kit',
    kind: 'package',
    pkg: '@merfolk-js/astro-mermaid-kit',
    summary:
      'An Astro integration that turns mermaid fences into captioned figures, in light and dark, with the lightbox built in.',
    home: { href: 'https://merfolk-astro.jasonworden.com/', label: 'Read the docs' },
    repo: 'https://github.com/merfolk-js/mermaid-kit/tree/main/packages/astro-mermaid-kit',
  },
  {
    name: 'starlight-mermaid',
    kind: 'package',
    pkg: '@merfolk-js/starlight-mermaid',
    summary: 'A Starlight plugin that sets up astro-mermaid-kit for a docs site in one line.',
    home: { href: 'https://merfolk-astro.jasonworden.com/starlight/', label: 'Read the docs' },
    repo: 'https://github.com/merfolk-js/mermaid-kit/tree/main/packages/starlight-mermaid',
  },
  {
    name: 'vitepress-mermaid-kit',
    kind: 'package',
    pkg: '@merfolk-js/vitepress-mermaid-kit',
    summary:
      'The same figures for a VitePress site: captions, light and dark, the lightbox and highlighted source.',
    home: { href: 'https://merfolk-astro.jasonworden.com/vitepress/', label: 'Read the docs' },
    repo: 'https://github.com/merfolk-js/mermaid-kit/tree/main/packages/vitepress-mermaid-kit',
  },
  {
    name: 'mermaid-kit',
    kind: 'package',
    pkg: '@merfolk-js/mermaid-kit',
    summary:
      'What the other kits are built on, for a site made with any other tool: Markdown plugins, a browser runtime and a stylesheet.',
    home: { href: 'https://merfolk-astro.jasonworden.com/outside-astro/', label: 'Read the docs' },
    repo: 'https://github.com/merfolk-js/mermaid-kit/tree/main/packages/mermaid-kit',
  },
  {
    name: 'astro-mermaid-starter',
    kind: 'starter',
    summary:
      'An Astro template for content sites with many diagrams, with rendering, linting and formatting wired in.',
    home: { href: 'https://merfolk-astro-starter.jasonworden.com/', label: 'See the demo' },
    repo: 'https://github.com/merfolk-js/astro-mermaid-starter',
  },
  {
    name: 'starlight-mermaid-starter',
    kind: 'starter',
    summary:
      'The same setup for a Starlight docs site: diagrams that render, lint and format out of the box.',
    home: { href: 'https://merfolk-starlight-starter.jasonworden.com/', label: 'See the demo' },
    repo: 'https://github.com/merfolk-js/starlight-mermaid-starter',
    llms: 'https://merfolk-starlight-starter.jasonworden.com/llms.txt',
  },
];
