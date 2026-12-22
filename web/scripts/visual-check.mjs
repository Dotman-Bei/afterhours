// Visual check for the frontend-ui plan. Serves web/dist with `vite preview` and opens both routes at 1440 px and 390 px:
// the landing `/` (every section of spec section 8.2 present, its imagery drawn, header controls inside the viewport)
// and the exit window `/app/` (after the first load ends: every panel present and labelled), then the "Run the story"
// panel in each of its states (spec section 8.6). Idle, cancelled and failed run on the built page with Friendbot held or
// refused, so the run stops before it can sign anything; running and done replay the committed reference run through the
// panel's own hook on a dev-server page (`test/visual/run-states.html`), which sends nothing. Fails on horizontal
// scrolling, and writes screenshots to docs/design/build/. Compare them with docs/design/ref/superstate-*.png.
import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { createServer, preview } from "vite";

const web = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = resolve(web, "..", "docs", "design", "build");
const SECTIONS = ["hero", "problem", "how", "audiences", "control", "proof", "scope", "risks", "neighbours", "closing", "footer"];
const PANELS = ["source", "identity", "authorization", "nav", "share-value", "capacity", "reserves", "exits", "run", "reference-run", "disclosure"];
const LABELS = ["live", "partial", "snapshot", "static"];
const RUN_STATES = ["idle", "running", "done", "cancelled", "failed"];
const FRIENDBOT = "https://friendbot.stellar.org/**";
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

/** The run panel as the check sees it: its state, its tag, how it stopped, and what it shows. */
function runPanel() {
  const panel = document.querySelector('[data-panel="run"]');
  return {
    state: panel?.getAttribute("data-state"),
    tag: panel?.getAttribute("data-source"),
    failure: panel?.querySelector(".run__failure")?.getAttribute("data-failure") ?? null,
    steps: panel?.querySelectorAll(".run__step").length ?? 0,
    beats: panel?.querySelectorAll(".run__step .ref__beat").length ?? 0,
    tiles: panel?.querySelectorAll(".run__result .tile").length ?? 0,
    overflow: document.documentElement.scrollWidth - window.innerWidth,
  };
}

mkdirSync(out, { recursive: true });
const server = await preview({ root: web, logLevel: "silent", preview: { host: "127.0.0.1", port: 4317, strictPort: true } });
const dev = await createServer({ root: web, logLevel: "silent", server: { host: "127.0.0.1", port: 4318, strictPort: true } });
await dev.listen();
const failures = [];
const seen = new Set();
let shots = 0;
const browser = await chromium.launch();

/** Checks the run panel against what its state must show, and screenshots the #run band. */
async function shootRun(page, name, state, expected) {
  await page.waitForSelector(`[data-panel="run"][data-state="${state}"]`, { timeout: 60_000 });
  // The pill just pressed would otherwise be captured in its hover fill.
  await page.mouse.move(0, 0);
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  const run = await page.evaluate(runPanel);
  for (const [key, value] of Object.entries(expected)) {
    const ok = typeof value === "function" ? value(run[key]) : run[key] === value;
    if (!ok) failures.push(`run ${state} ${name}: ${key} is ${run[key]}`);
  }
  if (run.steps !== 10) failures.push(`run ${state} ${name}: ${run.steps} steps, expected 10`);
  if (run.overflow > 0) failures.push(`run ${state} ${name}: the page scrolls ${run.overflow}px sideways`);
  await page.locator("#run").screenshot({ path: join(out, `run-${state}-${name}.png`) });
  seen.add(state);
  shots += 1;
}

try {
  const url = server.resolvedUrls?.local[0];
  const devUrl = dev.resolvedUrls?.local[0];
  if (url === undefined || devUrl === undefined) throw new Error("vite reported no local URL");
  for (const [name, width, height] of VIEWPORTS) {
    // Reduced motion holds the hero ring and the running mark still, so the screenshots are repeatable.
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
    for (const [id, label] of app.panels) {
      const allowed = id === "run" ? ["ready"] : LABELS;
      if (!allowed.includes(label ?? "")) failures.push(`exit window ${name}: ${id} is labelled ${label}`);
    }
    if (app.art.length < 1) failures.push(`exit window ${name}: the hero picture is missing`);
    if (app.overflow > 0) failures.push(`exit window ${name}: the page scrolls ${app.overflow}px sideways`);
    if (app.header > 0) failures.push(`exit window ${name}: the header runs ${app.header}px past the viewport`);
    await page.screenshot({ path: join(out, `exit-window-${name}.png`), fullPage: true });
    shots += 1;

    // Idle, then a run whose Friendbot never answers, cancelled; then one whose Friendbot is refused. No account is ever funded.
    await shootRun(page, name, "idle", { tag: "ready", beats: 0, tiles: 0 });
    await page.route(FRIENDBOT, () => undefined);
    const held = page.waitForRequest((request) => request.url().startsWith("https://friendbot.stellar.org/"), { timeout: 60_000 });
    await page.getByRole("button", { name: "Run", exact: true }).click();
    await held;
    await page.getByRole("button", { name: "Cancel", exact: true }).click();
    await shootRun(page, name, "cancelled", { tag: "cancelled", failure: "cancelled", tiles: 0 });
    await page.unroute(FRIENDBOT);
    await page.route(FRIENDBOT, (route) => route.abort("connectionrefused"));
    await page.getByRole("button", { name: "Run again", exact: true }).click();
    await shootRun(page, name, "failed", { tag: "failed", failure: "network", tiles: 0 });
    await page.unroute(FRIENDBOT);

    // Running and done: the committed reference run replayed through the panel on the dev server's check page.
    for (const [state, expected] of [
      ["running", { tag: "live", beats: (n) => n > 0, tiles: 0 }],
      ["done", { tag: "live", beats: (n) => n > 0, tiles: 4 }],
    ]) {
      await page.goto(new URL(`test/visual/run-states.html?state=${state}`, devUrl).href, { waitUntil: "load" });
      await page.getByRole("button", { name: "Run", exact: true }).click();
      await shootRun(page, name, state, expected);
    }
    await page.close();
  }
} finally {
  await browser.close();
  await dev.close();
  await server.close();
}
for (const state of RUN_STATES) if (!seen.has(state)) failures.push(`run: the ${state} state was never shown`);
if (failures.length > 0) {
  console.error(`VISUAL CHECK FAIL\n${failures.join("\n")}`);
  process.exit(1);
}
console.log(
  `VISUAL CHECK PASS: ${shots} screenshots, ${SECTIONS.length} landing sections, ${PANELS.length} panels, ${RUN_STATES.length} run states, no horizontal overflow`,
);
