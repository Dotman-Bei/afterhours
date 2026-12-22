// Builds remotion/src/timeline.json: audio-first scene lengths (narration + 0.6 s), footage segments with source ranges and speeds
// computed from word anchors, and the labels per segment. Links the clips and wavs it uses into remotion/public/ (git-ignored).
// Only the live-run stretches are ever sped up, and each carries a visible "SPED UP n x" label. Usage: node scripts/plan.mjs
import { readFileSync, writeFileSync, mkdirSync, existsSync, linkSync, copyFileSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const demo = resolve(process.cwd());
const FPS = 30, PAD = 0.6;
const CLIP = { RUN: "RUN-t4", S1: "S1-t1", S2: "S2-t1", S4x: "S4x-t3", S5x: "S5x-t3", S7x: "S7x-t2", S8: "S8-t1", S9: "S9-t2" };
const REF = "Reference run, 2026-12-21 (committed evidence)";
const REF_CIRCLE = "Circle USDC reference run, 2026-12-21 (committed evidence)";

const words = (id) => JSON.parse(readFileSync(`${demo}/tts/${id}.words.json`, "utf8"));
const wordStart = (w, text, nth = 0) => {
  const hits = w.words.filter((x) => x.text.replace(/[^A-Za-z0-9'-]/g, "").replace(/'s$/, "") === text);
  if (hits.length <= nth) throw new Error(`anchor word "${text}" #${nth} not found`);
  return hits[nth].start;
};
const dur = (clip) => Number(readFileSync(`${demo}/capture/${CLIP[clip]}.json`, "utf8") && JSON.parse(readFileSync(`${demo}/capture/${CLIP[clip]}.json`, "utf8")).seconds);

const scenes = [];
let cursor = 0;
function add(id, build) {
  const w = words(id);
  const D = Math.round((w.seconds + PAD) * FPS) / FPS;
  const segs = [];
  let at = 0;
  const seg = (clip, from, outDur, rate = 1, label, extra = {}) => {
    const frames = Math.round(outDur * FPS);
    segs.push({ clip, src: `${CLIP[clip]}.mp4`, from: Number(from.toFixed(3)), rate: Number(rate.toFixed(4)), at: Math.round(at * FPS), frames, label, ...extra });
    at += frames / FPS;
  };
  const rest = () => D - at;
  build({ w, D, seg, rest, ws: (t, n) => wordStart(w, t, n) });
  const total = Math.round(at * FPS);
  const frames = Math.round(D * FPS);
  if (Math.abs(total - frames) > 1 && total < frames) console.log(`  note ${id}: footage ${(total / FPS).toFixed(2)}s covers ${(frames / FPS).toFixed(2)}s (the rest is held by a card)`);
  scenes.push({ id, start: cursor, frames, audio: `${id}.wav`, words: w.words, segs, labels: ["Stellar testnet \u00b7 labelled mocks"] });
  cursor += frames;
}

add("S1", ({ D, seg }) => seg("S1", 0.8, D));
add("S2", ({ D, seg }) => seg("S2", 0.3, D));
add("S3", ({ D, seg }) => {
  seg("RUN", 6.5, 3.0);
  const left = D - 3.0, rate = (99.0 - 9.5) / left;
  seg("RUN", 9.5, left, rate, `SPED UP ${rate.toFixed(0)}\u00d7`);
});
add("S4", ({ ws, seg, rest }) => {
  const cut = ws("The", 1) - 0.15;
  seg("RUN", 99.0, cut, 1, undefined, { zoom: { scale: 1.25, ox: 20, oy: 44 } });
  seg("S4x", 4.9, rest(), 1, REF);
});
add("S5", ({ ws, seg, rest }) => {
  const a = ws("fails", 0) - 0.3, b = ws("Holder", 0) - 0.15;
  seg("RUN", 108.4, a);
  seg("S5x", 5.0, b - a, 1, REF);
  seg("RUN", 115.0, rest(), 1, undefined, { zoom: { scale: 1.25, ox: 20, oy: 16 } });
});
add("S6", ({ ws, seg, rest }) => {
  const t = ws("LP", 0) - 0.2, rate = (142.0 - 120.5) / t;
  seg("RUN", 120.5, t, rate, `SPED UP ${rate.toFixed(1)}\u00d7`);
  // result view: the page scrolls to the LP tile at source 150-154 s; line that up with "a profit of fourteen dollars forty"
  const target = ws("took", 0);                    // scene time at which source 153.7 s (the page has scrolled to the LP tile) should be on screen
  const from = Math.max(143.0, 153.7 - (target - t));
  const r = rest();
  const play = Math.min(r, 156.6 - from);
  seg("RUN", from, play, 1, undefined, { pan: -250 });   // panned up 250 px: the LP tile sits behind the caption bar otherwise
  if (r - play > 0.02) seg("RUN", 156.6, r - play, 1, undefined, { freeze: true, pan: -250 });   // the page is idle at the end of the take: hold its last frame
});
add("S7", ({ D, ws, seg }) => {
  const avail = 13.2 - 4.3; // explorer stretch of the S7x take: content-ready 3.71 s, the page switches to the landing at 13.3 s
  const cut = Math.max(ws("Here", 0) - 0.2, D - avail);
  seg("S7x", 15.6, cut);
  seg("S7x", 4.3, D - cut, 1, REF_CIRCLE);
});
add("S8", ({ D, seg }) => {
  seg("S8", 0.9, 10.1);
  seg("S8", 13.3, 5.0);
  seg("S8", 20.8, D - 15.1);
});
add("S9", ({ seg }) => seg("S9", 2.4, 10.7));

mkdirSync(`${demo}/remotion/public`, { recursive: true });
const need = new Set();
for (const s of scenes) { need.add(`capture/${s.segs[0] && ""}`); }
const link = (from, to) => { if (existsSync(to)) rmSync(to); try { linkSync(from, to); } catch { copyFileSync(from, to); } };
for (const s of scenes) {
  link(`${demo}/tts/${s.audio}`, `${demo}/remotion/public/${s.audio}`);
  for (const g of s.segs) link(`${demo}/capture/${g.src}`, `${demo}/remotion/public/${g.src}`);
}
const timeline = { fps: FPS, width: 1920, height: 1080, totalFrames: cursor, outroFrames: Math.round(3.5 * FPS), titleFrames: Math.round(3.0 * FPS), scenes };
writeFileSync(`${demo}/remotion/src/timeline.json`, JSON.stringify(timeline));
console.log(`total ${(cursor / FPS).toFixed(1)} s (${cursor} frames)`);
for (const s of scenes) console.log(s.id, `${(s.frames / FPS).toFixed(1)}s`, s.segs.map((g) => `${g.clip}@${g.from}x${g.rate}/${(g.frames / FPS).toFixed(1)}s`).join("  "));
