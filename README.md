# merfolkjs.com

The homepage of [merfolk-js](https://github.com/merfolk-js), served at <https://merfolk.jasonworden.com>:
one page that introduces the org's Mermaid tools and links to each one's docs or demo.

It is a plain [Astro](https://astro.build) site with no framework on the page. Its one diagram is
drawn by the org's own [astro-mermaid-kit](https://merfolk-astro.jasonworden.com). Colours, type, logos,
favicons and the share card come from [merfolk-js/brand](https://github.com/merfolk-js/brand).

```bash
pnpm install
pnpm dev      # http://localhost:4321
pnpm verify   # everything CI runs
```

Cloudflare Workers Builds deploys each push to `main`: see [docs/deploying.md](docs/deploying.md).

merfolk-js is created and maintained by [Jason Worden](https://github.com/jasonworden).
Contributions are welcome: open an [issue](https://github.com/merfolk-js/merfolkjs.com/issues) or a
pull request on this repo.

The code is MIT licensed. The merfolk-js name and logos identify the project; see the brand
guide's [terms](https://github.com/merfolk-js/brand/blob/main/BRAND.md#using-the-name-and-logos).
