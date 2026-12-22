// Scene capture for the Afterhours demo. Usage: node scripts/capture.mjs <scene> [take]
// Browser scenes only: Playwright page.screencast (JPEG frames) -> ffmpeg constant 30 fps H.264. Nothing here signs, sends or
// stores anything except the run panel's own throwaway-key testnet run, which the user pressed Run on in the script's name.
// No secret is read or printed. Output goes to capture/ (git-ignored).
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, rmSync, readdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { execFileSync } from "node:child_process";

const require = createRequire(resolve(process.cwd(), "../../web/package.json"));
const { chromium } = require("playwright");
const BASE = "http://127.0.0.1:5180";
const OUT = resolve(process.cwd(), "capture");
const EXPERT = "https://stellar.expert/explorer/testnet/tx/";
const TX = {
  exit: ["a5f400a3483c48b3605d542d22153f933266d28aa8fe0b852bd3025ee65c1f76", "6374195"],
  refused: ["ca6f98c7d8e33250de27f4fbb94a70e4851235a2f81841391bd91de8d4d20d09", "6374197"],
  circle: ["75f255293870ed914c18aa00103012c8e192c21ac5cc0721de73be0db50d811d", "6374390"],
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const assert = (ok, msg) => { if (!ok) throw new Error(`GATE FAIL: ${msg}`); console.log(`gate ok: ${msg}`); };

/** Eased scroll to y over ms, stepped per animation frame inside the page so the screencast sees smooth paints. */
async function scrollTo(page, y, ms) {
  await page.evaluate(([to, dur]) => new Promise((done) => {
    const from = scrollY, t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      scrollTo(0, from + (to - from) * e);
      k < 1 ? requestAnimationFrame(step) : done();
    };
    requestAnimationFrame(step);
  }), [y, ms]);
}
const sectionTop = (page, id) => page.evaluate((i) => { const e = document.querySelector(`[data-section="${i}"]`); return e ? Math.round(e.getBoundingClientRect().top + scrollY) : -1; }, id);
const inView = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.top < innerHeight - 250 && r.bottom > 40; }, sel);

/** Runs fn(page, ctx) under a screencast and encodes the frames. Returns the mp4 path. */
async function capture(name, take, fn, { viewport = { width: 1920, height: 1080 }, headless = true } = {}) {
  mkdirSync(OUT, { recursive: true });
  const dir = join(OUT, `${name}-t${take}-frames`);
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({ headless, args: headless ? [] : ["--disable-backgrounding-occluded-windows", "--disable-renderer-backgrounding", "--disable-background-timer-throttling", "--disable-features=CalculateNativeWinOcclusion", "--window-position=0,0"] });
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  // CDP screencast timestamps are milliseconds (hence the / 1000 in onFrame)
  let lastArrival = Date.now();
  const frames = [];
  const logs = [];
  page.on("console", (m) => { if (m.type() === "error") logs.push(m.text().slice(0, 200)); });
  await page.screencast.start({ size: viewport, quality: 100, onFrame: ({ data, timestamp }) => { lastArrival = Date.now(); const f = join(dir, `${String(frames.length).padStart(6, "0")}.jpg`); writeFileSync(f, data); frames.push({ f, t: timestamp / 1000 }); } });
  try { await page.screencast.showActions({ cursor: "pointer" }); } catch (e) { console.log("showActions unavailable:", e.message.slice(0, 80)); }
  const t0 = Date.now();
  let err;
  const ctxo = { events: [], t0, now: () => (Date.now() - t0) / 1000 };
  try { await fn(page, ctxo); } catch (e) { err = e; }
  await sleep(300);
  const tail = (Date.now() - lastArrival) / 1000; // the screencast is paint-driven: an idle page emits no frames, so the last frame is held for the idle tail
  await page.screencast.stop();
  await browser.close();
  if (frames.length < 2) throw new Error("no frames captured");
  // concat list with per-frame durations, then constant fps
  const lines = ["ffconcat version 1.0"];
  for (let i = 0; i < frames.length; i++) {
    const d = i + 1 < frames.length ? Math.max(0.001, frames[i + 1].t - frames[i].t) : Math.max(0.05, tail);
    lines.push(`file '${frames[i].f.replace(/\\/g, "/")}'`, `duration ${d.toFixed(4)}`);
  }
  lines.push(`file '${frames[frames.length - 1].f.replace(/\\/g, "/")}'`);
  const list = join(dir, "list.txt"); writeFileSync(list, lines.join("\n"));
  const mp4 = join(OUT, `${name}-t${take}.mp4`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-preset", "fast", "-crf", "16", "-an", mp4], { stdio: "inherit" });
  writeFileSync(join(OUT, `${name}-t${take}.json`), JSON.stringify({ name, take, frames: frames.length, seconds: (frames.at(-1).t - frames[0].t), events: ctxo.events, consoleErrors: logs, gate: err ? String(err.message) : "pass" }, null, 1));
  rmSync(dir, { recursive: true, force: true });
  console.log(`${name} take ${take}: ${frames.length} frames, ${(frames.at(-1).t - frames[0].t).toFixed(1)} s -> ${mp4}${err ? "  GATE: FAIL" : ""}`);
  if (err) throw err;
  return mp4;
}

const SCENES = {
  async S1(page) {
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" }); await sleep(700);
    const h1 = await page.locator("h1").first().innerText();
    assert(/Dollar exits for tokenized-fund\s+shares, any day, any hour\./i.test(h1.replace(/\n/g, " ")), `hero headline reads "${h1.replace(/\n/g, " ")}"`);
    await sleep(3800);
    const p = await sectionTop(page, "problem");
    await scrollTo(page, p, 3200); await sleep(3000);
    await scrollTo(page, p + 320, 5200); await sleep(1600);
    assert(await inView(page, '[data-section="problem"]'), "problem section on screen at the end");
  },
  async S2(page) {
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" }); await sleep(500);
    const how = await sectionTop(page, "how"), ctl = await sectionTop(page, "control");
    await scrollTo(page, how, 900); await sleep(900);
    await scrollTo(page, how + 420, 7000); await sleep(600);
    await scrollTo(page, ctl, 3200); await sleep(4200);
    assert(await page.getByText("The issuer stays in control").first().isVisible(), "'The issuer stays in control' visible in the last frame");
    assert(await inView(page, '[data-section="control"]'), "control section on screen");
  },
  async S4x(page, ctx) { await explorer(page, "exit", "Successful", 9000, ctx); },
  async S5x(page, ctx) { await explorer(page, "refused", "Failed", 9000, ctx); },
  async S7x(page, ctx) {
    await explorer(page, "circle", "Successful", 9500, ctx);
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" }); await sleep(400);
    const proof = await sectionTop(page, "proof");
    ctx.events.push({ what: "proof-start", t: Number(ctx.now().toFixed(2)) });
    await scrollTo(page, proof, 800); await sleep(1500); await scrollTo(page, proof + 420, 7000); await sleep(1500);
    assert(await inView(page, '[data-section="proof"]'), "landing proof section on screen");
  },
  async S8(page) {
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" }); await sleep(400);
    const ctl = await sectionTop(page, "control"), scope = await sectionTop(page, "scope"), risks = await sectionTop(page, "risks");
    await scrollTo(page, ctl + 200, 900); await sleep(300);
    await scrollTo(page, ctl + 700, 9000); await sleep(500);
    await scrollTo(page, scope, 3000); await sleep(5000);
    await scrollTo(page, risks, 2500); await sleep(2000);
    await scrollTo(page, risks + 260, 5500); await sleep(1500);
    const txt = (await page.locator("main, body").first().innerText()).toLowerCase();
    assert(/not audited/.test(txt) && /testnet/.test(txt) && /mock/.test(txt), "page copy carries 'not audited', 'testnet' and 'mock'");
    assert(await inView(page, '[data-section="risks"]'), "risks section on screen at the end");
  },
  async S9(page) {
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" }); await sleep(400);
    const c = await sectionTop(page, "closing");
    await scrollTo(page, Math.max(0, c - 300), 1200); await sleep(5000);
    assert(await inView(page, '[data-section="closing"]'), "closing section on screen");
  },
};

async function explorer(page, which, status, hold = 9000, ctx) {
  const [hash, ledger] = TX[which];
  await page.goto(EXPERT + hash, { waitUntil: "load" });
  await page.waitForFunction((s) => document.body.innerText.includes(s), status, { timeout: 40000 });
  await page.addStyleTag({ content: "body{zoom:1.2}" });
  await sleep(700);
  ctx?.events.push({ what: "content-ready", t: Number(ctx.now().toFixed(2)) });
  const t = await page.evaluate(() => document.body.innerText);
  assert(t.includes(hash), `explorer page shows ${hash.slice(0, 8)}…`);
  assert(new RegExp(`Status:\\s*${status}`).test(t), `explorer status reads ${status}`);
  assert(t.includes(ledger), `explorer ledger ${ledger}`);
  await sleep(hold);
}

export { capture, SCENES, sleep, assert, scrollTo, sectionTop, BASE };
if (process.argv[1] && process.argv[1].endsWith("capture.mjs")) {
  const [, , scene, take = "1"] = process.argv;
  if (!SCENES[scene]) { console.error("scenes:", Object.keys(SCENES).join(", "), "(run take: scripts/run-take.mjs)"); process.exit(2); }
  await capture(scene, take, SCENES[scene]);
}
