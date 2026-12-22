// Probe: screenshots of the landing sections and the three explorer pages at 1920x1080, to plan the scene scripts. Output is git-ignored.
import { createRequire } from "node:module";
import { resolve } from "node:path";
const require = createRequire(resolve(process.cwd(), "../../web/package.json"));
const { chromium } = require("playwright");
const out = resolve(process.cwd(), "capture/_probe");
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
const p = await ctx.newPage();
await p.goto("http://127.0.0.1:5180/", { waitUntil: "networkidle" });
const ids = await p.$$eval("[data-section]", (els) => els.map((e) => [e.getAttribute("data-section"), Math.round(e.getBoundingClientRect().top + scrollY), Math.round(e.getBoundingClientRect().height)]));
console.log(JSON.stringify(ids));
for (const [id, top] of ids) { await p.evaluate((y) => scrollTo(0, y), top); await p.waitForTimeout(400); await p.screenshot({ path: `${out}/land-${id}.png` }); }
const txs = { exit: "a5f400a3483c48b3605d542d22153f933266d28aa8fe0b852bd3025ee65c1f76", refused: "ca6f98c7d8e33250de27f4fbb94a70e4851235a2f81841391bd91de8d4d20d09", circle: "75f255293870ed914c18aa00103012c8e192c21ac5cc0721de73be0db50d811d" };
for (const [k, h] of Object.entries(txs)) { await p.goto(`https://stellar.expert/explorer/testnet/tx/${h}`, { waitUntil: "load" }); await p.waitForTimeout(6000); await p.screenshot({ path: `${out}/expert-${k}.png` }); }
await b.close();
