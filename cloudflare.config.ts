// luqmanismat.com on Cloudflare: static files from dist/, plus a small Worker for the films.
//   npm run check:deploy   build and check, uploads nothing
//   npm run deploy         uploads: only on the owner's word
// This is the live site. The move and the way back to Vercel are in docs/CLOUDFLARE.md.
import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "luqmanismat",
    compatibilityDate: "2026-12-01",
    entrypoint: "./worker/index.js",
    env: { ASSETS: bindings.assets() },
    assets: {
      htmlHandling: "drop-trailing-slash", // /blog/fel-stages, the addresses the site already has
      notFoundHandling: "404-page",
      runWorkerFirst: ["/assets/film/*"],
    },
    // Answers for www while its DNS record is proxied; the bare domain has a redirect rule (docs/CLOUDFLARE.md).
    triggers: [{ type: "fetch", pattern: "www.luqmanismat.com/*", zone: "luqmanismat.com" }],
    workersDev: true, // the copy for checking
  },
});
