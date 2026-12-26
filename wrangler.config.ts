// Build-side settings only (experimental file format read by `cf`). dist/ is written by dist.mjs.
import { defineWranglerConfig } from "wrangler/experimental-config";

export default defineWranglerConfig({
  assetsDirectory: "./dist",
  types: { generate: false },
});
