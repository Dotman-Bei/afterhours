import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/**
 * `AFTERHOURS_WEB_BASE` sets the public base path at build time: `/` by default, `/afterhours/`
 * for a GitHub Pages project site. The page bundles `../deployments/testnet.json`, so the dev
 * server may read the repo root.
 */
export default defineConfig({
  base: process.env.AFTERHOURS_WEB_BASE?.trim() || "/",
  plugins: [react()],
  server: { fs: { allow: [".."] } },
});
