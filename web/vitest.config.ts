import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  // The browser run's tests import the root package's demo modules and fakes: one SDK, as in the build.
  resolve: { dedupe: ["@stellar/stellar-sdk"] },
  test: {
    include: ["test/**/*.test.ts", "test/**/*.test.tsx"],
    // Data tests run in Node: jsdom's Uint8Array is another realm's and the SDK's XDR checks reject it.
    // React tests opt into jsdom with a `// @vitest-environment jsdom` first line.
    environment: "node",
    testTimeout: 30_000,
    // The frontend-ui tokens test reads the stylesheets with `?raw`; without this vitest replaces CSS with "".
    css: true,
  },
});
