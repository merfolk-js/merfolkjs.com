import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { projects } from '../src/projects';
import { sections, site } from '../src/site';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const read = (file: string) => fs.readFileSync(path.join(dist, file), 'utf8');
const exists = (file: string) => fs.existsSync(path.join(dist, file));
const count = (text: string, pattern: RegExp) => (text.match(pattern) ?? []).length;

const pages = fs
  .readdirSync(dist, { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.html'));
const home = read('index.html');

/** The value of every `attr="…"` on the page. */
const attributes = (html: string, attr: string) =>
  [...html.matchAll(new RegExp(`\\s${attr}="([^"]*)"`, 'g'))].map(([, value]) => value ?? '');

/** The `content` of a `<meta>` tag, found by its `name` or `property`. */
const meta = (key: string) =>
  home.match(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`))?.[1];

describe('internal links and assets', () => {
  it('resolve to a file in dist/ on every page', () => {
    const missing = pages.flatMap((page) =>
      [...attributes(read(page), 'href'), ...attributes(read(page), 'src')]
        .filter((url) => url.startsWith('/') && !url.startsWith('//'))
        .map((url) => decodeURI(url.split(/[?#]/)[0] ?? ''))
        .filter((url) => !exists(url.endsWith('/') ? `${url}index.html` : url))
        .map((url) => `${page}: ${url}`),
    );
    expect(pages.length).toBeGreaterThan(0);
    expect(missing).toEqual([]);
  });

  it('point at an element on the page for every #fragment', () => {
    const ids = new Set(attributes(home, 'id'));
    const fragments = attributes(home, 'href')
      .filter((href) => href.startsWith('#'))
      .map((href) => href.slice(1));
    expect(fragments.length).toBeGreaterThan(0);
    expect(fragments.filter((id) => !ids.has(id))).toEqual([]);
  });

  it('include each manifest icon', () => {
    const manifest = JSON.parse(read('site.webmanifest')) as { icons: { src: string }[] };
    expect(manifest.icons.filter(({ src }) => !exists(src))).toEqual([]);
  });
});

describe('the diagram', () => {
  it('is built as one astro-mermaid-kit figure, with its caption and Enlarge button', () => {
    expect(count(home, /<pre class="mermaid" data-diagram="flowchart TD/g)).toBe(1);
    expect(count(home, /class="mermaid-figure/g)).toBe(1);
    expect(count(home, /<button [^>]*class="mermaid-enlarge"/g)).toBe(1);
    expect(home).toMatch(/class="mermaid-caption-text">The merfolk-js projects</);
  });

  it('names every project it draws', () => {
    const diagram = (home.match(/data-diagram="([^"]*)"/)?.[1] ?? '').replaceAll('&quot;', '"');
    for (const { name } of projects) expect(diagram).toContain(`"${name}"`);
    expect(diagram).toContain('"mermaid-lint"');
  });

  it('loads the kit runtime, which draws the diagram in the browser', () => {
    // Astro bundles the kit's runtime into the page's one module script, which starts it with
    // the site's config, dark selector included.
    const scripts = home.match(/<script type="module" src="[^"]+"/g) ?? [];
    expect(scripts).toHaveLength(1);
    const src = scripts[0]?.match(/src="([^"]+)"/)?.[1] ?? '';
    expect(read(src)).toMatch(/darkSelector:.html\[data-theme='dark'\]/);
  });
});

describe('the home page', () => {
  it('puts packages and starters in their own sections', () => {
    const section = (id: string) =>
      home.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`))?.[0] ?? '';
    // Each card's repository link, in order: the only github.com link in a card.
    const repos = (html: string) =>
      [...html.matchAll(/<li class="card"[\s\S]*?href="(https:\/\/github\.com\/[^"]+)"/g)].map(
        ([, href]) => href,
      );
    expect(repos(section('packages'))).toEqual(
      projects.filter(({ kind }) => kind === 'package').map(({ repo }) => repo),
    );
    expect(repos(section('starters'))).toEqual(
      projects.filter(({ kind }) => kind === 'starter').map(({ repo }) => repo),
    );
  });

  it('has one card per project, linking to its docs or demo and its repository', () => {
    const hrefs = new Set(attributes(home, 'href'));
    expect(count(home, /<li class="card"/g)).toBe(projects.length);
    for (const project of projects) {
      expect(hrefs).toContain(project.home.href);
      expect(hrefs).toContain(project.repo);
      if (project.pkg) expect(hrefs).toContain(`https://www.npmjs.com/package/${project.pkg}`);
    }
  });

  it('opens every link to another site or subdomain in a new tab', () => {
    const links = pages.flatMap(
      (page) => read(page).match(/<a\s[^>]*href="https?:\/\/[^"]*"[^>]*>/g) ?? [],
    );
    expect(links.length).toBeGreaterThan(0);
    expect(
      links.filter(
        (link) => !/\starget="_blank"/.test(link) || !/\srel="[^"]*\bnoopener\b[^"]*"/.test(link),
      ),
    ).toEqual([]);
  });

  it("keeps the tagline's Mermaid link next to its colon", () => {
    expect(home).toMatch(/>Mermaid<\/a>: a lightbox/);
  });

  it('links mermaid-lint, the npm scope and the GitHub org', () => {
    const hrefs = new Set(attributes(home, 'href'));
    expect(hrefs).toContain('https://mermaidlint.com/');
    expect(hrefs).toContain('https://www.npmjs.com/org/mermaid-lint');
    expect(hrefs).toContain('https://www.npmjs.com/org/merfolk-js');
    expect(hrefs).toContain('https://github.com/merfolk-js');
  });

  it('has GitHub and npm icon links and a theme toggle in the header, each labelled', () => {
    const header = home.match(/<header[\s\S]*?<\/header>/)?.[0] ?? '';
    expect(header).toMatch(
      /<a [^>]*href="https:\/\/github\.com\/merfolk-js"[^>]*aria-label="[^"]+"/,
    );
    expect(header).toMatch(
      /<a [^>]*href="https:\/\/www\.npmjs\.com\/org\/merfolk-js"[^>]*aria-label="[^"]+"/,
    );
    expect(header).toMatch(/<button [^>]*data-theme-toggle[^>]*>/);
    expect(header).toMatch(/<button [^>]*aria-label="Dark mode"/);
    expect(header).toMatch(/<button [^>]*aria-pressed="false"/);
    // The toggle is set apart from the links by a rule drawn on its list item.
    expect(header).toMatch(/<li class="theme-item"[^>]*>\s*<button [^>]*data-theme-toggle/);
    const links = header.match(/<nav class="header-links"[\s\S]*?<\/nav>/)?.[0] ?? '';
    expect(count(links, /<svg [^>]*aria-hidden="true"/g)).toBe(4);
  });

  it('draws each theme toggle with masks of its own', () => {
    // The header and the phone menu each have a toggle, and its icon is drawn with two masks: with
    // the same ids, one copy would use the other's, which goes when that copy is hidden.
    const toggles = home.match(/<button [^>]*data-theme-toggle[\s\S]*?<\/button>/g) ?? [];
    expect(toggles).toHaveLength(2);
    const ids = toggles.map((toggle) =>
      [...toggle.matchAll(/<mask [^>]*?\bid="([^"]+)"/g)].map(([, id]) => id),
    );
    expect(new Set(ids.flat()).size).toBe(4);
    toggles.forEach((toggle, i) => {
      const used = [...toggle.matchAll(/mask="url\(#([^)]+)\)"/g)].map(([, id]) => id);
      expect(used).toEqual(ids[i]);
    });
  });

  it('has a phone menu: a button opening a popover of the sections, llms.txt and the theme', () => {
    const header = home.match(/<header[\s\S]*?<\/header>/)?.[0] ?? '';
    expect(header).toMatch(
      /<button [^>]*class="icon-link menu-button"[^>]*popovertarget="site-menu"/,
    );
    const menu = header.match(/<nav id="site-menu"[\s\S]*?<\/nav>/)?.[0] ?? '';
    expect(menu).toMatch(/<nav id="site-menu"[^>]*\spopover[\s>=]/);
    expect(menu).toMatch(/aria-label="Menu"/);
    // Each section link points at a section on the home page.
    const ids = new Set(attributes(home, 'id'));
    const links = attributes(menu, 'href').filter((href) => href.startsWith('/#'));
    expect(links).toEqual(['/#fit', '/#packages', '/#starters', '/#mermaid-lint']);
    expect(links.filter((href) => !ids.has(href.slice(2)))).toEqual([]);
    expect(menu).toContain('href="/llms.txt"');
    expect(menu).toMatch(/<button [^>]*data-theme-toggle/);
  });

  it('has an llms.txt button in the header, leading to /llms.txt', () => {
    const header = home.match(/<header[\s\S]*?<\/header>/)?.[0] ?? '';
    expect(header).toMatch(
      /<a [^>]*class="llms-link"[^>]*href="\/llms\.txt"[^>]*>[\s\S]*?llms\.txt\s*<\/a>/,
    );
  });

  it('credits what the site is built with in the footer, each linked', () => {
    const footer = home.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '';
    const line = footer.match(/<p class="built-with"[\s\S]*?<\/p>/)?.[0] ?? '';
    expect(line).toMatch(/Site built with/);
    expect(line).toMatch(/<\/a>\.\s*<\/p>/);
    for (const { name, href } of site.builtWith)
      expect(line).toContain(`<a href="${href}" target="_blank" rel="noopener">${name}</a>`);
  });

  it('says what merfolk-js is in the footer: its maker, Mermaid and mermaid-lint, each linked', () => {
    const footer = home.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '';
    const tree =
      footer.match(/<ul [^>]*class="footer-tree footer-credits"[\s\S]*?<\/ul>/)?.[0] ?? '';
    expect(footer).toMatch(/<p class="footer-root" id="footer-about">\s*merfolk-js is\s*<\/p>/);
    expect(tree).toContain('aria-labelledby="footer-about"');
    const credits = [...tree.matchAll(/<a href="([^"]*)" target="_blank" rel="noopener">/g)];
    expect(credits.map(([, href]) => href)).toEqual([
      site.author.href,
      'https://mermaid.js.org/',
      site.mermaidLint.href,
    ]);
    expect(tree).toMatch(
      new RegExp(
        `made by\\s*</span>\\s*<span class="footer-name">\\s*${site.author.name}\\s*</span>`,
      ),
    );
    expect(tree).toMatch(/<svg class="footer-name"[^>]*role="img" aria-label="mermaid-lint"/);
  });

  it("links the home page's sections from the footer", () => {
    const footer = home.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '';
    const nav = footer.match(/<nav [^>]*class="footer-nav"[\s\S]*?<\/nav>/)?.[0] ?? '';
    expect(nav).toContain('aria-label="On this site"');
    const ids = new Set(attributes(home, 'id'));
    const links = attributes(nav, 'href');
    expect(links).toEqual(['/', ...sections.map(({ href }) => href)]);
    expect(links.slice(1).filter((href) => !ids.has(href.slice(2)))).toEqual([]);
  });

  it('draws the footer under a wave, with shapes that are hidden from assistive tech', () => {
    const footer = home.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '';
    expect(footer).toMatch(/<div class="wave" aria-hidden="true" data-play-once>/);
    expect(footer).toMatch(/<div class="bubbles" aria-hidden="true" data-play-once>/);
    expect(count(footer, /<i class="bubble bubble-(circle|square|diamond)"/g)).toBe(8);
    // The wave's pattern is named once on the page, or it would be drawn in another's colours.
    expect(count(home, /\sid="footer-wave"/g)).toBe(1);
    expect(footer).toContain('fill="url(#footer-wave)"');
  });

  it('links a new issue on the site repo from the footer', () => {
    const footer = home.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '';
    expect(footer).toMatch(
      /<a href="https:\/\/github\.com\/merfolk-js\/merfolkjs\.com\/issues\/new" target="_blank" rel="noopener">\s*<svg[^>]*>[\s\S]*?<\/svg>\s*Report an issue\s*<\/a>/,
    );
  });

  it('publishes no email address', () => {
    for (const page of pages) expect(read(page)).not.toMatch(/mailto:|@[a-z0-9-]+\.[a-z]{2,}\b/i);
  });

  it('has one h1, a main landmark and a skip link to it', () => {
    expect(count(home, /<h1[\s>]/g)).toBe(1);
    expect(home).toContain('<main id="main"');
    expect(home).toContain('href="#main"');
  });

  it('gives every image an alt attribute', () => {
    const imgs = home.match(/<img\b[^>]*>/g) ?? [];
    expect(imgs.length).toBeGreaterThan(0);
    expect(imgs.filter((img) => !/\salt="/.test(img))).toEqual([]);
  });

  it('adds no script of its own beyond the theme script', () => {
    // The kit's runtime is a module script with a src; the only inline one is BaseLayout's.
    const inline = (home.match(/<script(?![^>]*\ssrc=)[^>]*>[\s\S]*?<\/script>/g) ?? []).filter(
      (script) => !/type="application\/json"/.test(script),
    );
    expect(inline).toHaveLength(1);
    expect(inline[0]).toContain('prefers-color-scheme: dark');
  });
});

describe('meta tags', () => {
  it('sets the title, description and canonical URL', () => {
    expect(home).toMatch(/<title>merfolk-js: tools for Mermaid diagrams<\/title>/);
    expect(meta('description')).toMatch(/^merfolk-js makes small, open-source tools/);
    expect(home).toContain('<link rel="canonical" href="https://merfolk.jasonworden.com/"');
  });

  it('sets Open Graph and Twitter cards with the brand share image', () => {
    expect(meta('og:url')).toBe('https://merfolk.jasonworden.com/');
    expect(meta('og:image')).toBe('https://merfolk.jasonworden.com/og-card.png');
    expect(meta('og:image:width')).toBe('1200');
    expect(meta('og:image:height')).toBe('630');
    expect(meta('twitter:card')).toBe('summary_large_image');
    expect(meta('twitter:image')).toBe('https://merfolk.jasonworden.com/og-card.png');
    expect(exists('og-card.png')).toBe(true);
  });

  it('links the brand favicon set', () => {
    for (const href of [
      '/favicon.ico',
      '/favicon.svg',
      '/apple-touch-icon.png',
      '/site.webmanifest',
    ])
      expect(attributes(home, 'href')).toContain(href);
  });

  it('keeps the 404 page out of search results', () => {
    const notFound = read('404.html');
    expect(notFound).toContain('<meta name="robots" content="noindex"');
    expect(notFound).not.toContain('rel="canonical"');
  });
});

describe('llms.txt', () => {
  const llms = read('llms.txt');

  it('opens with the site name and its description as a quote', () => {
    expect(llms.startsWith(`# ${site.name}\n\n> ${site.description}\n`)).toBe(true);
  });

  it('lists every project under its kind, with its home, source and npm package', () => {
    const between = (from: string, to: string) =>
      llms.slice(llms.indexOf(from), llms.indexOf(to, llms.indexOf(from)));
    const packages = between('## Packages', '## Starter templates');
    const starters = between('## Starter templates', '## Related');
    for (const project of projects) {
      const part = project.kind === 'package' ? packages : starters;
      expect(part).toContain(`- [${project.name}](${project.home.href}): ${project.summary}`);
      expect(part).toContain(`Source: ${project.repo}`);
      if (project.pkg) expect(part).toContain(`npm: \`${project.pkg}\``);
      if (project.llms) expect(part).toContain(`llms.txt: ${project.llms}`);
    }
  });

  it('links mermaid-lint and its own llms.txt', () => {
    expect(llms).toContain(`- [mermaid-lint](${site.mermaidLint.href})`);
    expect(llms).toContain(`llms.txt: ${site.mermaidLint.llms}`);
  });
});

describe('sitemap and robots.txt', () => {
  it('lists the home page and not the 404 page', () => {
    const urls = [...read('sitemap-0.xml').matchAll(/<loc>([^<]*)<\/loc>/g)].map(([, url]) => url);
    expect(urls).toEqual(['https://merfolk.jasonworden.com/']);
  });

  it('points crawlers at the sitemap', () => {
    expect(read('robots.txt')).toContain(
      'Sitemap: https://merfolk.jasonworden.com/sitemap-index.xml',
    );
    expect(read('sitemap-index.xml')).toContain('https://merfolk.jasonworden.com/sitemap-0.xml');
  });
});
