# Deploying

<https://merfolkjs.com> is the Cloudflare Worker `merfolkjs-com`, which serves `dist/` as static
assets with no code of its own. Cloudflare Workers Builds builds and deploys it from this
repository on each push to `main`. No Cloudflare token is stored in GitHub.

This follows the public-repository route in astro-mermaid-starter's
[deploying guide](https://github.com/merfolk-js/astro-mermaid-starter/blob/main/docs/deploying.md#choosing-a-setup):
GitHub requires the `ci` check before anything merges to `main`, so a host that builds from Git
only ever sees changes that passed.

## Setup

1. **Ruleset first.** The "Default branch" ruleset on `main`, copied from
   merfolk-js/astro-mermaid-starter's: pull request required, squash merge only, the `ci` check
   (GitHub Actions) required and up to date, no deletion and no force push. It was in place before
   any Git build was connected. Workers Builds deploys every push to `main` without waiting for
   `ci`, so this ruleset is the only gate.
2. **Repository access.** The Cloudflare GitHub App ("Cloudflare Workers and Pages") is installed
   on the `merfolk-js` org with access to all repositories. If that is ever narrowed to selected
   repositories, this one must stay in the list: without access Cloudflare can still clone the
   public repository but gets no push events, so nothing deploys and nothing says so.
3. **Workers Builds.** In the Cloudflare dashboard, **Compute > Workers & Pages > Create
   application > Import a repository**, `merfolk-js/merfolkjs.com`, with:
   - Worker name: `merfolkjs-com`, the same as `name` in `wrangler.jsonc`
   - Production branch: `main`; builds for other branches off (no previews)
   - Build command: `pnpm build`
   - Deploy command: `pnpm exec wrangler deploy`
   - Root directory: `/`

   The build image reads Node from `.node-version` and pnpm from `packageManager`.

4. **Domains.** `wrangler deploy` attaches the `routes` in `wrangler.jsonc` as custom domains:
   `merfolkjs.com` and `www.merfolkjs.com`. Cloudflare creates their DNS records (type `Worker`)
   and certificates, so don't edit those records by hand.
   - **Temporary mirror:** `merfolk.jasonworden.com` is a third custom domain on the same Worker,
     for corporate networks that block `merfolkjs.com` while it is newer than 30 days. Until it is
     removed, the site's `site` URL and its links to the other merfolk-js sites use the
     `merfolk-*.jasonworden.com` mirrors. Remove the route and switch the links back once
     `merfolkjs.com` is old enough.
5. **www redirect.** A redirect rule in the `merfolkjs.com` zone (**Rules > Redirect Rules**,
   "www.merfolkjs.com to apex") sends `http.host eq "www.merfolkjs.com"` to
   `concat("https://merfolkjs.com", http.request.uri.path)` with a `301`, keeping the query string.
   It runs before the Worker. It is scoped to that one host; the zone's other hostnames and
   settings are untouched.

`wrangler.jsonc` turns off the `workers.dev` address and preview URLs, so the site lives only on
its own domain.

## Google Search Console

Search Console shows which pages Google has indexed and lets you ask it to crawl a page again.
The site doesn't need it to build or deploy.

The site has a Domain property, `sc-domain:merfolkjs.com`, set up on 2026-12-17 with the steps
below.

1. **Add a Domain property** for `merfolkjs.com`, not a URL-prefix property: one Domain property
   covers the apex and `www.`.
2. **Verify it with a DNS TXT record** in the `merfolkjs.com` zone on Cloudflare. Search Console
   offers to add the record through Cloudflare itself. Keep the record: deleting it drops the
   verification.
3. **Submit the sitemap**, `https://merfolkjs.com/sitemap-index.xml`. `@astrojs/sitemap` writes it
   at build time, and `public/robots.txt` names it too.
4. **Request indexing** for `https://merfolkjs.com/` with URL Inspection.

Search Console only reports what Google has crawled, typically a few days behind a deploy.

## After merging

Workers Builds builds the merge commit and posts a check run on it. After a merge:

1. Confirm the Cloudflare check run on the merge commit succeeded:

   ```bash
   gh api repos/merfolk-js/merfolkjs.com/commits/<merge-sha>/check-runs \
     -q '.check_runs[] | select(.app.slug == "cloudflare-workers-and-pages") | "\(.name) \(.status) \(.conclusion)"'
   ```

   - `completed success`: the build deployed.
   - `in_progress` or `queued`: wait, then run it again.
   - `completed failure`: the build failed and the previous version stays live. The build log is
     in the dashboard under the Worker's **Deployments** (or **Builds**) tab.
   - No Cloudflare check run after a few minutes: check the GitHub App's repository access
     (Setup, step 2).

2. Fetch the site over HTTPS and confirm the change is live, for example:

   ```bash
   curl -sS https://merfolkjs.com/ | grep "<text the merge added>"
   curl -sSI https://www.merfolkjs.com/ | grep -i -E '^(HTTP|location)'   # 301 to the apex
   ```

## Rolling back

If a deploy goes out broken, roll back first and fix forward after: `pnpm exec wrangler rollback`,
or pick the previous version in the Worker's **Deployments** page in the dashboard.
