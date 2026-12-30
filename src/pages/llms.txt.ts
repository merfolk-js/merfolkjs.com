// /llms.txt: this site in plain Markdown for AI tools (https://llmstxt.org), built from the same
// data as the page (src/site.ts and src/projects.ts), so the two never disagree. A project whose
// own site has an llms.txt gets a link to it, so a tool can read on from here.
import type { APIRoute } from 'astro';
import { projects, type Project } from '../projects';
import { site } from '../site';

const item = ({ name, home, summary, repo, pkg, llms }: Project) =>
  [
    `- [${name}](${home.href}): ${summary}`,
    pkg && `  npm: \`${pkg}\` (https://www.npmjs.com/package/${pkg})`,
    `  Source: ${repo}`,
    llms && `  llms.txt: ${llms}`,
  ]
    .filter(Boolean)
    .join('\n');

const section = (title: string, kind: Project['kind']) =>
  [`## ${title}`, '', ...projects.filter((project) => project.kind === kind).map(item)].join('\n');

const lint = site.mermaidLint;

export const text = [
  `# ${site.name}`,
  '',
  `> ${site.description}`,
  '',
  'Each kit turns Mermaid fences into figures with a lightbox built in. Use the one for your site: astro-mermaid-kit for Astro, starlight-mermaid for Starlight, vitepress-mermaid-kit for VitePress, and mermaid-kit, which the others are built on, for any other tool. The starters are new sites with a kit and mermaid-lint already set up.',
  '',
  section('Packages', 'package'),
  '',
  section('Starter templates', 'starter'),
  '',
  '## Related',
  '',
  `- [${lint.name}](${lint.href}): ${lint.summary}`,
  `  npm: the @mermaid-lint packages (${lint.npm})`,
  `  Source: ${lint.repo}`,
  `  llms.txt: ${lint.llms}`,
  '',
  '## Optional',
  '',
  `- [merfolk-js on GitHub](${site.github}): every project's source.`,
  `- [merfolk-js on npm](${site.npm}): the published packages.`,
  '',
].join('\n');

export const GET: APIRoute = () =>
  new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
