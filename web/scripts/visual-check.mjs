// Visual check for the frontend-ui plan. Serves web/dist with `vite preview` and opens both routes at 1440 px and 390 px:
// the landing `/` (every section of spec section 8.2 present, its imagery drawn, header controls inside the viewport)
// and the exit window `/app/` (after the first load ends: every panel present and labelled). Fails on horizontal
// scrolling, and writes full-page screenshots to docs/design/build/. Compare them with docs/design/ref/superstate-*.png.
import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { preview } from "vite";

const web = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = resolve(web, "..", "docs", "design", "build");
const SECTIONS = ["hero", "problem", "how", "audiences", "control", "proof", "scope", "risks", "neighbours", "closing", "footer"];
const PANELS = ["source", "identity", "authorization", "nav", "share-value", "capacity", "reserves", "exits", "reference-run", "disclosure"];
const LABELS = ["live", "partial", "snapshot", "static"];
const VIEWPORTS = [
  ["desktop", 1440, 900],
  ["mobile", 390, 844],
];

/** Measures what every route must hold: no sideways scroll, header controls on screen, every picture drawn. */
function measure() {
  const right = Math.max(0, ...[...document.querySelectorAll(".site-header *")].map((el) => el.getBoundingClientRect().right));
  return {
    sections: [...document.querySelectorAll("[data-section]")].map((el) => el.getAttribute("data-section")),
    panels: [...document.querySelectorAll("[data-panel]")].map((el) => [el.getAttribute("data-panel"), el.getAttribute("data-source")]),
    art: [...document.querySelectorAll("svg.art")].map((el) => {
      const box = el.getBoundingClientRect();
      return [el.getAttribute("class"), Math.round(box.width), Math.round(box.height)];
    }),
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    header: Math.ceil(right - window.innerWidth),
  };
}

mkdirSync(out, { recursive: true });
const server = await preview({ root: web, logLevel: "silent", preview: { host: "127.0.0.1", port: 4317, strictPort: true } });
const failures = [];
let shots = 0;
const browser = await chromium.launch();
try {
  const url = server.resolvedUrls?.local[0];
  if (url === undefined) throw new Error("vite preview reported no local URL");
  for (const [name, width, height] of VIEWPORTS) {
    // Reduced motion holds the hero ring still, so the screenshots are repeatable.
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });

    await page.goto(url, { waitUntil: "load" });
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const landing = await page.evaluate(measure);
    if (landing.sections.join(",") !== SECTIONS.join(",")) failures.push(`landing ${name}: sections are ${landing.sections.join(",")}`);
    if (landing.art.length !== 3) failures.push(`landing ${name}: ${landing.art.length} pictures, expected 3`);
    for (const [art, w, h] of landing.art) if (w < 100 || h < 100) failures.push(`landing ${name}: ${art} is drawn at ${w}x${h}`);
    if (landing.overflow > 0) failures.push(`landing ${name}: the page scrolls ${landing.overflow}px sideways`);
    if (landing.header > 0) failures.push(`landing ${name}: the header runs ${landing.header}px past the viewport`);
    await page.screenshot({ path: join(out, `landing-${name}.png`), fullPage: true });
    shots += 1;

    await page.goto(new URL("app/", url).href, { waitUntil: "load" });
    // The first load ends live, partial or on the snapshot; each RPC step times out after 8 s.
    await page.waitForSelector('[data-panel="source"]:not([data-source="loading"])', { timeout: 45_000 });
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const app = await page.evaluate(measure);
    const ids = app.panels.map(([id]) => id).join(",");
    if (ids !== PANELS.join(",")) failures.push(`exit window ${name}: panels are ${ids}`);
    for (const [id, label] of app.panels) if (!LABELS.includes(label ?? "")) failures.push(`exit window ${name}: ${id} is labelled ${label}`);
    if (app.art.length < 1) failures.push(`exit window ${name}: the hero picture is missing`);
    if (app.overflow > 0) failures.push(`exit window ${name}: the page scrolls ${app.overflow}px sideways`);
    if (app.header > 0) failures.push(`exit window ${name}: the header runs ${app.header}px past the viewport`);
    await page.screenshot({ path: join(out, `exit-window-${name}.png`), fullPage: true });
    shots += 1;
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
console.log(`VISUAL CHECK PASS: ${shots} screenshots, ${SECTIONS.length} landing sections, ${PANELS.length} panels, no horizontal overflow`);
