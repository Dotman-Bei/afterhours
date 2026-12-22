// The run take (feeds S3 to S6): one continuous capture of the real "Run the story" panel on /app/#run.
// The panel draws throwaway keypairs in memory, funds them through Friendbot and sends every transaction to Stellar testnet itself.
// This script only clicks Run and scrolls to follow the steps; it never fabricates state. Usage: node scripts/run-take.mjs [take]
import { capture, sleep, assert, scrollTo, BASE } from "./capture.mjs";

const take = process.argv[2] ?? "1";
const panel = '[data-panel="run"]';

async function snapshot(page) {
  return page.evaluate((sel) => {
    const p = document.querySelector(sel);
    const steps = [...p.querySelectorAll(".run__step")].map((li) => ({ title: li.querySelector(".run__title")?.textContent?.trim() ?? "", state: li.getAttribute("data-state") ?? "", beats: li.querySelectorAll(".ref__beats > li").length }));
    return { state: p.getAttribute("data-state"), status: p.querySelector(".run__status")?.textContent ?? "", steps };
  }, panel);
}
/** Keep the working step comfortably in view (what a viewer would do): scroll smoothly only when it drifts out of the safe band. */
async function follow(page) {
  const y = await page.evaluate((sel) => {
    const rows = [...document.querySelectorAll(`${sel} .run__step`)];
    const live = rows.find((r) => r.getAttribute("data-state") === "running") ?? [...rows].reverse().find((r) => r.getAttribute("data-state") !== "pending");
    if (!live) return null;
    const r = live.getBoundingClientRect();
    return r.top < 120 || r.bottom > innerHeight - 330 ? Math.round(scrollY + r.top - 200) : null;
  }, panel);
  if (y !== null) await scrollTo(page, Math.max(0, y), 900);
}

await capture("RUN", take, async (page, ctx) => {
  await page.goto(`${BASE}/app/#run`, { waitUntil: "load" });
  await page.waitForSelector(panel);
  await sleep(2500);
  const top = await page.evaluate((sel) => Math.round(document.querySelector(sel).getBoundingClientRect().top + scrollY - 24), panel);
  await scrollTo(page, top, 1200); await sleep(1800);
  const before = await snapshot(page);
  assert(before.state === "idle", `panel is idle (Ready) before Run`);
  assert((await page.locator(".run__disclosure").innerText()).includes("Throwaway keys are held in memory only"), "disclosure line visible before the click");
  await sleep(1500);
  ctx.events.push({ t: ctx.now(), what: "click-run" });
  await page.getByRole("button", { name: "Run", exact: true }).click();
  let last = "";
  const deadline = Date.now() + 8 * 60_000;
  for (;;) {
    await sleep(350);
    const s = await snapshot(page);
    const key = s.steps.map((x) => `${x.state}:${x.beats}`).join("|") + s.state;
    if (key !== last) { last = key; ctx.events.push({ t: Number(ctx.now().toFixed(2)), state: s.state, status: s.status, steps: s.steps.map((x) => `${x.state}:${x.beats}`) }); }
    if (s.state === "done" || s.state === "failed") break;
    if (Date.now() > deadline) throw new Error("GATE FAIL: run did not finish within 8 minutes");
    await follow(page);
  }
  const end = await snapshot(page);
  ctx.events.push({ t: Number(ctx.now().toFixed(2)), what: "end", state: end.state });
  if (end.state === "failed") {
    // never present a failed run as a success: log the panel's own reason, then stop
    const why = await page.evaluate((sel) => document.querySelector(`${sel} .run__failure`)?.textContent ?? "", panel);
    ctx.events.push({ what: "failure-reason", why });
    console.log("panel failure:", why);
  }
  assert(end.state === "done", `run finished in state done (got ${end.state})`);
  await sleep(1200);
  await scrollTo(page, top, 1600); await sleep(4500);
  const text = await page.locator(panel).innerText();
  assert(/9,990/.test(text) && /10,000/.test(text), "result shows 10,000 shares and 9,990 paid");
  assert(/SellerNotAuthorized/.test(text) && /code 4/.test(text), "refused exit shows SellerNotAuthorized, code 4");
  assert(/14\.40/.test(text) && /1\.000576/.test(text), "LP result shows profit 14.40 and share value 1.000576");
  assert(end.steps.every((x) => x.state === "success" || x.state === "failed-as-expected"), "every step finished (success or failed-as-expected)");
  await scrollTo(page, top + 380, 4000); await sleep(3000);
  const mark = await page.evaluate((sel) => document.querySelector(sel).querySelector(".run__step[data-state=\"failed-as-expected\"]")?.textContent ?? "", panel);
  assert(mark.includes("SellerNotAuthorized"), "failed-as-expected step carries SellerNotAuthorized");
}, { headless: false });
