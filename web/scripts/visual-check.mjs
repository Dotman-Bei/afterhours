// Visual check for the frontend-ui plan. Serves web/dist with `vite preview`, waits for the first load to end,
// fails on a missing or unlabelled panel or on horizontal scrolling, and writes full-page screenshots at
// 1440 px and 390 px to docs/design/build/. Compare them with docs/design/ref/superstate-*.png.
import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { preview } from "vite";

const web = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = resolve(web, "..", "docs", "design", "build");
const PANELS = ["source", "identity", "authorization", "nav", "share-value", "capacity", "reserves", "exits", "disclosure"];
const LABELS = ["live", "partial", "snapshot", "static"];
const VIEWPORTS = [
  ["desktop", 1440, 900],
  ["mobile", 390, 844],
];

mkdirSync(out, { recursive: true });
const server = await preview({ root: web, logLevel: "silent", preview: { host: "127.0.0.1", port: 4317, strictPort: true } });
const failures = [];
const browser = await chromium.launch();
try {
  const url = server.resolvedUrls?.local[0];
  if (url === undefined) throw new Error("vite preview reported no local URL");
  for (const [name, width, height] of VIEWPORTS) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(url, { waitUntil: "load" });
    // The first load ends live, partial or on the snapshot; each RPC step times out after 8 s.
    await page.waitForSelector('[data-panel="source"]:not([data-source="loading"])', { timeout: 45_000 });
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const report = await page.evaluate(() => ({
      panels: [...document.querySelectorAll("[data-panel]")].map((el) => [el.getAttribute("data-panel"), el.getAttribute("data-source")]),
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    }));
    const ids = report.panels.map(([id]) => id).join(",");
    if (ids !== PANELS.join(",")) failures.push(`${name}: panels are ${ids}`);
    for (const [id, label] of report.panels) if (!LABELS.includes(label ?? "")) failures.push(`${name}: ${id} is labelled ${label}`);
    if (report.overflow > 0) failures.push(`${name}: the page scrolls ${report.overflow}px sideways`);
    await page.screenshot({ path: join(out, `exit-window-${name}.png`), fullPage: true });
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
if (failures.length > 0) {
  console.error(`VISUAL CHECK FAIL\n${failures.join("\n")}`);
  process.exit(1);
}
console.log(`VISUAL CHECK PASS: ${VIEWPORTS.length} screenshots, ${PANELS.length} panels, no horizontal overflow`);
