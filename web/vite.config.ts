import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/**
 * `AFTERHOURS_WEB_BASE` sets the public base path at build time: `/` by default, `/afterhours/`
 * for a GitHub Pages project site. The site is one static page per route (spec section 8.1):
 * `index.html` is the landing (`/`) and `app/index.html` the exit window (`/app/`), so a deep link
 * is a real file on any static host and needs no client router or 404 fallback. `appType: "mpa"`
 * turns off the dev server's SPA fallback, so a wrong path is a 404 instead of the landing. The
 * pages bundle `../deployments/*.json`, so the dev server may read the repo root. The browser run
 * (spec section 8.6) imports the root package's demo modules; `dedupe` resolves their
 * `@stellar/stellar-sdk` to this package's copy, so the page bundles one SDK and builds without the
 * root's `node_modules`.
 */
export default defineConfig({
  base: process.env.AFTERHOURS_WEB_BASE?.trim() || "/",
  appType: "mpa",
  plugins: [react()],
  resolve: { dedupe: ["@stellar/stellar-sdk"] },
  server: { fs: { allow: [".."] } },
  build: {
    rolldownOptions: {
      input: {
        landing: fileURLToPath(new URL("./index.html", import.meta.url)),
        app: fileURLToPath(new URL("./app/index.html", import.meta.url)),
      },
    },
  },
});
