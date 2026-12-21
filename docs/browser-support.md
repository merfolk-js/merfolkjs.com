# Browser support

The site targets [Baseline](https://web.dev/baseline) **2025**: features that every major browser
engine supported by the end of 2025. Today that means Chrome and Edge 141 or later, Firefox 145 or
later, and Safari 26.2 or later. On iPhone and iPad, Safari comes with the system, so that is iOS
and iPadOS 26.2 or later.

Visitors mostly arrive from search, often on work machines whose browsers their company manages
and updates late. A fixed target about a year old keeps the page working for them while still
allowing modern CSS. Vite builds for its own default, Baseline Widely available, unless told
otherwise, so the target is set explicitly; the build then ships less CSS, because Lightning CSS
adds fewer fallbacks and prefixes. The Popover API that opens the phone menu is well inside the
target. Newer features, such as CSS anchor positioning (Baseline in 2026), are outside it.

A browser older than the target still gets the page. It may miss what's newer than it.

## What follows the target

| Where                                                    | What it does                                                                                          |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `browserslist` in `package.json`                         | The query, `baseline 2025`. `pnpm exec browserslist` lists the browsers                               |
| `vite.build.target` in `astro.config.ts`                 | Read from the query. What Vite lowers and prefixes CSS for, and lowers `<script>` blocks' own code to |
| `plugin/use-baseline` (Stylelint)                        | Flags CSS features outside the target in `.css` files                                                 |
| `baseline-js/use-baseline` (`eslint-plugin-baseline-js`) | Flags JavaScript features outside the target in `src/`, including `<script>` blocks                   |

`pnpm lint` runs both rules. `available: 2025` in `stylelint.config.mjs`, `BASELINE` in
`eslint.config.mjs` and the query in `package.json` name the same target; change them together.

Some things don't follow it:

- **Not linted:** `<style>` blocks in `.astro` files, because Stylelint reads only `.css` files;
  HTML elements and attributes; dependencies' code, such as astro-mermaid-kit's runtime, which
  ships as its authors built it; and code that runs in Node rather than a browser (config files,
  `tests/`). Of `src/`, only the theme script in `BaseLayout.astro` runs in visitors' browsers;
  the rest runs at build time, but it's checked too, so code that moves into a script is already
  inside the target.

A year target doesn't move. Bump it by hand when you want newer features, in the three places
above. Stylelint then reports any exception comment that the new target makes unnecessary, so you
know what to clean up. Dependabot keeps browserslist and `baseline-browser-mapping`, the data it
reads the target from, current in its `browsers` group.

## A feature outside the target

A feature that isn't in the target is fine to use if the page still works without it.

**If a browser can just skip it, write it plainly.** A browser drops a declaration it doesn't
understand and keeps the rest of the rule, so a property or value that only adds to the page needs
no guard. `plugin/use-baseline` still flags it, so add a one-line exception that says what happens
without it:

```css
html {
  -webkit-text-size-adjust: 100%;
  /* stylelint-disable-next-line plugin/use-baseline -- Limited availability; Chrome on Android reads it, and the prefixed line above covers Safari. */
  text-size-adjust: 100%;
}
```

Don't wrap a line like that in `@supports` just to quiet the lint: the browser skips it anyway, so
the wrapper only adds CSS.

**Use `@supports` when support changes what else the CSS says:** a different rule for browsers
without the feature, declarations that only make sense together, or a new selector, since a browser
that doesn't know a selector drops the whole rule. `plugin/use-baseline` accepts a feature inside an
`@supports` block that tests for it. A see-through panel, for example, is only readable with the
blur behind it:

```css
.panel {
  background: white;
}

@supports (backdrop-filter: blur(8px)) {
  .panel {
    background: rgb(255 255 255 / 60%);
    backdrop-filter: blur(8px);
  }
}
```

The exception comment is also the answer when `@supports` can't test a feature safely:

- A font name, such as `ui-monospace` in a `font-family` list: `@supports` accepts any name, so it
  can't tell, and a browser without it uses the next font in the list.
- JavaScript: `baseline-js/use-baseline` flags a feature even behind a check such as
  `'requestIdleCallback' in window`, so give it a fallback and an exception.

```css
/* stylelint-disable-next-line plugin/use-baseline -- Limited availability; @supports can't test a font name, and a browser without it uses the next one. */
```

In TypeScript or a `<script>`, the same with
`// eslint-disable-next-line baseline-js/use-baseline -- …`. Keep exceptions to one line;
`git grep "use-baseline --"` lists them all.
