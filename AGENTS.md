# AGENTS.md

Guidance for AI agents and contributors working in this repository.

## What this is

The merfolk-js homepage, <https://merfolk.jasonworden.com>: one Astro page (plus a 404 page and
`/llms.txt`) with a pitch, a diagram of how the projects fit, a card per project and a footer. It
is a plain Astro site, not Starlight, and adds no client JavaScript beyond astro-mermaid-kit's
runtime and one inline script in `BaseLayout.astro`: the theme. It sets `data-theme` on `<html>`
from the header's toggle (kept in `localStorage`) or else the system setting; `tokens.css` and the
kit's `darkSelector` read it. It also shows the other theme's icon while the pointer is over the
toggle, closes the phone menu when one of its links is followed, and sets `data-seen` on the
footer's wave and shapes when they first show, which starts their one animation.

## Layout

- `src/pages/index.astro`: the home page and its diagram (`<MermaidDiagram>`).
- `src/pages/llms.txt.ts`: `/llms.txt` for AI tools, built from `site.ts` and `projects.ts`. A
  project's `llms` field links its own site's llms.txt; set it only once that file is live.
- `src/projects.ts`: the project cards. Add or change a project here; `kind` puts it under Packages or Starters.
- `src/components/ProjectCard.astro`: one card. `Icon.astro`: an inlined Iconify icon (Simple Icons for logos, Lucide for UI).
- `src/site.ts`: the site's name, description, links, share image, mermaid-lint, the home page's
  sections (the phone menu's links) and the footer's "built with" credit.
- `src/layouts/BaseLayout.astro`: `<head>` (meta, Open Graph, Twitter, favicons) and header (the
  llms.txt button, GitHub and npm icons, theme toggle; on a phone, a menu button and popover pane
  instead).
- `src/components/SiteFooter.astro`: the footer, dark water under a wave in both themes, after
  jasonworden.com's: a tree of what merfolk-js is, a tree of the projects (each linked to its own
  site, from `src/projects.ts`; not to this page's sections, which go nowhere new), then the
  licence note and the links. `src/styles/footer.css` draws it and says how;
  `MermaidLintLogo.astro` is mermaid-lint's logo, inline so its name takes the footer's colours.
- `src/components/HeroMark.astro`: the hero's drawing, the mark drawn in and animated in CSS only
  (after mermaidlint.com's hero); still under `prefers-reduced-motion`.
- `src/components/ThemeToggle.astro`: the theme toggle, in the header and the phone menu: one drawing
  that turns from a sun into a moon. Its icons' licences are in `THIRD-PARTY-LICENSES`.
- `src/components/BrandName.astro`: a project name in Fredoka 600 with hyphens drawn as edges.
- `src/styles/tokens.css`: copied unchanged from merfolk-js/brand. `global.css`: the page styles.
- `public/`: the brand's favicon set, lockups, mark and dark share card (`og-card.png`), copied
  from merfolk-js/brand, and `robots.txt`.
- `tests/built-site.test.ts`: Vitest checks on `dist/`: internal links resolve, the diagram is
  built, meta tags, sitemap and robots.txt.
- `wrangler.jsonc`: the Cloudflare Worker that serves `dist/` as static assets.
- `docs/`: [deploying](docs/deploying.md) and [browser support](docs/browser-support.md).

## Commands

Node 26 (`.node-version`) and pnpm 10.

| Command       | Purpose                                         |
| ------------- | ----------------------------------------------- |
| `pnpm dev`    | Dev server.                                     |
| `pnpm build`  | Build to `dist/`.                               |
| `pnpm format` | Prettier.                                       |
| `pnpm lint`   | ESLint and Stylelint.                           |
| `pnpm check`  | `astro check` (types).                          |
| `pnpm test`   | Tests against `dist/`; run `pnpm build` first.  |
| `pnpm verify` | Everything CI runs. Run it before opening a PR. |

## Conventions

- `main` is guarded by the "Default branch" ruleset: a pull request, squash merge only, and the
  `ci` check passed and up to date. Workers Builds deploys every push to `main`, so that check is
  what keeps a failing change off the site.
- Use the brand's files as they are. To update them, copy them again from merfolk-js/brand.
- Text colours are the `--mf-*-text` tokens and `--mf-ink`/`--mf-muted`; the plain logo colours
  are for shapes only.
- The footer's dark ground is for the end of the page only, always under its wave: never put it
  behind content or between two sections. It sets the dark theme's text tokens again for itself,
  so keep those equal to `tokens.css`. Its shapes must never be behind text: `footer.css` hides the
  ones with no room beside the column, so change those widths if `--wrap` changes. Nothing else
  on the page may keep moving, and the shapes stop under `prefers-reduced-motion`.
- Keep `compressHTML: true` in `astro.config.ts`: Astro 7's default joins words in `.astro` prose.
- **The browser support target is Baseline 2025.** `pnpm lint` flags CSS and JavaScript outside
  it. In CSS, write a feature that a browser can skip as a plain declaration with a
  one-line exception comment, and use `@supports` only when the CSS without it must differ. See [docs/browser-support.md](docs/browser-support.md).

## Deploying

Cloudflare Workers Builds builds and deploys each push to `main`. Setup, domains and the check to
run after a merge are in [docs/deploying.md](docs/deploying.md) ("After merging"). Confirm the
deploy after every merge before calling the work done.
