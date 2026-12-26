# Moving luqmanismat.com from Vercel to Cloudflare

**Moved 25 December 2026.** luqmanismat.com is served from Cloudflare: the `www` route, the redirect rule for the bare domain, and the proxy on both records are on. Of the zone settings in step 4, none was changed. Vercel is untouched and is the way back. Each step that changes something public needs the owner's word.

## Where it stood before the move

- The domain is registered at Cloudflare and its DNS is already there. Only two records send visitors to Vercel: `A luqmanismat.com` to `76.76.21.21` and `CNAME www` to `cname.vercel-dns.com`, both "DNS only". The certificate for the domain and `*.luqmanismat.com` is active.
- The new site is plain files, so there is no framework to convert and no server, database, variable or secret to move. One small Worker (`worker/index.js`) serves the films in parts, which Safari needs.
- It fits the free plan. Requests for static files are free and unlimited; only film requests count toward the 100,000 a day.
- `npm run build` writes `dist/`: the live addresses (`/blog`, `/blog/<slug>`), search and share tags, sitemap, robots and a 404 page. It stops if a link leads nowhere or a file is over Cloudflare's 25 MiB limit.
- Every address in the live sitemap was tested on the local Cloudflare build: the home page, blog and 18 articles keep their address, the rest redirect (`public/_redirects`).

## Before the move (visitors see no change)

1. Finish the 4K film, then `npm run check:deploy`.
2. `npm run deploy`. This puts a copy on the account's `workers.dev` address for checking. The copy tells search engines not to list it and is not connected to the domain.
3. Check the copy: `shots/ranges.sh <address>`, `SITE=<address>/ node shots/parts.mjs`, and the site in Safari and on a phone.
4. Zone settings. They act only on proxied names:

| Setting | Now | Set to | Why |
|---|---|---|---|
| Browser Cache TTL | 4 hours | Respect Existing Headers | keeps the site's own cache times |
| Email Address Obfuscation | on | off | adds a script to pages |
| Automatic HTTPS Rewrites | on | off | edits page HTML |
| SSL mode | Flexible | Full (strict) | the safe setting if anything ever reaches an outside server |

5. Redirect rule: hostname equals `luqmanismat.com`, to `https://www.luqmanismat.com` plus the path, keep the query, status 301. Vercel does this today.
6. The route: uncomment `triggers` in `cloudflare.config.ts` and deploy. It acts only on a proxied record, so this also changes nothing yet.

## The move

Turn the proxy on (orange cloud) for the two records above. They keep their targets. Visitors move within about five minutes.

Then check the home page, an article, `/about`, the bare domain, a film range request, and the sitemap in Search Console. The Google verification record is not touched.

**The way back:** turn the proxy off on the same two records. Vercel still serves the old site.

## Pushing to GitHub

Vercel builds every push, and this repository no longer holds a Next.js app, so its builds would fail (the live site would stay as it is). Push `main` after the move, once the project's Git connection on Vercel is removed. The repository is public.

## After about a week

1. Vercel: remove both domains, then delete or pause the project.
2. Replace the route with a custom domain: delete the `www` CNAME, use `domains: ["www.luqmanismat.com"]` in place of `triggers` in `cloudflare.config.ts`, deploy. Point the bare domain's record at `192.0.2.0`, proxied; the redirect rule answers for it.
3. Set `workersDev: false`.
4. The old contact form's Supabase project gets no new messages after the move. Export what it holds before closing it.

## What visitors lose

The contact form (Contact now opens LinkedIn), the old service, work, About and privacy pages. They stay in git at `a811b4a` and earlier.
