import React from "react";
import { AbsoluteFill, Freeze, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import timeline from "./timeline.json";
import { COLORS, FONT, MONO, OutroCard, TitleCard } from "./Board";

type Word = { text: string; start: number; end: number };
type Seg = { clip: string; src: string; from: number; rate: number; at: number; frames: number; label?: string; freeze?: boolean; zoom?: { scale: number; ox: number; oy: number }; pan?: number };
type SceneT = { id: string; start: number; frames: number; audio: string; words: Word[]; segs: Seg[]; labels: string[] };

const FPS = timeline.fps;

/** Caption chunks from word timings: split at sentence ends; a long sentence is cut into equal parts of at most nine words, so no chunk is left with one or two words. */
function chunks(words: Word[]): Word[][] {
  const sentences: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    cur.push(w);
    if (/[.!?]$/.test(w.text)) { sentences.push(cur); cur = []; }
  }
  if (cur.length) sentences.push(cur);
  const out: Word[][] = [];
  for (const s of sentences) {
    const n = s.length <= 10 ? 1 : Math.ceil(s.length / 9);
    const size = Math.ceil(s.length / n);
    for (let i = 0; i < s.length; i += size) out.push(s.slice(i, i + size));
  }
  return out;
}

const Pill: React.FC<{ text: string; hot?: boolean }> = ({ text, hot }) => (
  <div
    style={{
      fontFamily: MONO, fontSize: 20, letterSpacing: 1, padding: "6px 14px", borderRadius: 8,
      color: hot ? "#0a0a0b" : COLORS.ink, background: hot ? COLORS.gold : "rgba(8,8,9,0.78)",
      border: `1px solid ${hot ? COLORS.gold : "rgba(244,242,238,0.35)"}`, textTransform: hot ? "uppercase" : "none",
    }}
  >
    {text}
  </div>
);

/** Word-timed captions: the chunk on screen is the one being spoken; spoken words are bright, the rest dimmed. */
const Captions: React.FC<{ words: Word[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const groups = chunks(words);
  let idx = -1;
  for (let i = 0; i < groups.length; i++) {
    const nextStart = i + 1 < groups.length ? groups[i + 1][0].start : Infinity;
    if (t >= groups[i][0].start - 0.08 && t < nextStart - 0.04) idx = i;
  }
  if (idx < 0) return null;
  const g = groups[idx];
  if (t > g[g.length - 1].end + 0.7) return null;
  return (
    <div
      style={{
        position: "absolute", left: 160, right: 160, bottom: 64, padding: "20px 36px", background: "rgba(8,8,9,0.82)", borderRadius: 14,
        fontFamily: FONT, fontSize: 46, fontWeight: 600, lineHeight: 1.22, textAlign: "center", textWrap: "balance" as const,
        boxShadow: "0 8px 40px rgba(0,0,0,0.5)",
      }}
    >
      {g.map((w, i) => (
        <span key={i} style={{ color: COLORS.ink, opacity: t >= w.start - 0.02 ? 1 : 0.5 }}>{w.text}{i < g.length - 1 ? " " : ""}</span>
      ))}
    </div>
  );
};

const Scene: React.FC<{ s: SceneT; first: boolean; last: boolean }> = ({ s, first, last }) => {
  const frame = useCurrentFrame();
  const active = s.segs.find((g) => frame >= g.at && frame < g.at + g.frames);
  const extra = active?.label ? [active.label] : [];
  const showTitle = first && frame < timeline.titleFrames;
  const showOutro = last && frame >= s.frames - timeline.outroFrames;
  return (
    <AbsoluteFill style={{ background: COLORS.bg }}>
      <Audio src={staticFile(s.audio)} />
      <div style={{ position: "absolute", left: 64, top: 72, width: 1792, height: 1008, overflow: "hidden", background: "#000" }}>
        {s.segs.map((g, i) => {
          const video = (
            <Video
              src={staticFile(g.src)}
              trimBefore={Math.round(g.from * FPS)}
              playbackRate={g.rate}
              muted
              // the run take was captured in a headed browser, whose 17 px scrollbar is cropped off the right edge
              style={g.clip === "RUN" ? { position: "absolute", left: 0, top: 0, width: Math.round((1792 * 1920) / 1903), height: 1008, objectFit: "fill" } : { position: "absolute", left: 0, top: 0, width: 1792, height: 1008, objectFit: "cover" }}
            />
          );
          return (
            <Sequence key={i} from={g.at} durationInFrames={g.frames} layout="none">
              <div style={{ position: "absolute", inset: 0, overflow: "hidden", transform: g.zoom || g.pan ? `translateY(${g.pan ?? 0}px) scale(${g.zoom?.scale ?? 1})` : undefined, transformOrigin: g.zoom ? `${g.zoom.ox}% ${g.zoom.oy}%` : undefined }}>
                {g.freeze ? <Freeze frame={0}>{video}</Freeze> : video}
              </div>
            </Sequence>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 64, top: 14, display: "flex", gap: 12, alignItems: "center" }}>
        {s.labels.map((l) => <Pill key={l} text={l} />)}
        {extra.map((l) => <Pill key={l} text={l} hot={l.startsWith("SPED UP")} />)}
      </div>
      {showTitle ? <TitleCardBare /> : null}
      {showOutro ? <OutroCardBare /> : null}
      <Captions words={s.words} />
    </AbsoluteFill>
  );
};

// The cards carry no caption of their own here: the live word-timed captions sit above them.
const TitleCardBare: React.FC = () => (<div style={{ position: "absolute", inset: 0 }}><TitleCard hideCaption /></div>);
const OutroCardBare: React.FC = () => (<div style={{ position: "absolute", inset: 0 }}><OutroCard hideCaption /></div>);

export const Final: React.FC = () => {
  const { fps } = useVideoConfig();
  void fps;
  const scenes = timeline.scenes as SceneT[];
  return (
    <AbsoluteFill style={{ background: COLORS.bg }}>
      {scenes.map((s, i) => (
        <Sequence key={s.id} from={s.start} durationInFrames={s.frames}>
          <Scene s={s} first={i === 0} last={i === scenes.length - 1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
