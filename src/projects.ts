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
    repo: 'https://github.com/merfolk-js/astro-mermaid-kit',
  },
  {
    name: 'mermaid-lightbox',
    kind: 'package',
    pkg: '@merfolk-js/mermaid-lightbox',
    summary:
      'Click any rendered Mermaid diagram to open it full screen, then zoom and pan. Works on any page, with any framework.',
    home: { href: 'https://merfolk-mermaid-lightbox.jasonworden.com/', label: 'Try the demo' },
    repo: 'https://github.com/merfolk-js/mermaid-lightbox',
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
