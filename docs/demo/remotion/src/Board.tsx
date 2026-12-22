import React from "react";
import { AbsoluteFill } from "remotion";
import { SCENES } from "./scenes";

export const COLORS = { bg: "#0a0a0b", ink: "#f4f2ee", dim: "#8d8a84", gold: "#c9a45c", line: "#2a2a2d" };
export const FONT = '"Inter", "Segoe UI", system-ui, sans-serif';
export const MONO = '"Cascadia Mono", "Consolas", monospace';

/** The caption layout of the final cut: bottom third, white on a dark translucent bar, two lines at most. */
export const Caption: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute",
      left: 160,
      right: 160,
      bottom: 64,
      padding: "20px 36px",
      background: "rgba(8,8,9,0.82)",
      borderRadius: 14,
      color: COLORS.ink,
      fontFamily: FONT,
      fontSize: 46,
      fontWeight: 600,
      lineHeight: 1.22,
      textAlign: "center",
      textWrap: "balance" as const,
      boxShadow: "0 8px 40px rgba(0,0,0,0.5)",
    }}
  >
    {text}
  </div>
);

const Label: React.FC<{ text: string; hot?: boolean }> = ({ text, hot }) => (
  <div
    style={{
      fontFamily: MONO,
      fontSize: 20,
      letterSpacing: 1,
      padding: "6px 14px",
      borderRadius: 8,
      color: hot ? "#0a0a0b" : COLORS.ink,
      background: hot ? COLORS.gold : "rgba(8,8,9,0.78)",
      border: `1px solid ${hot ? COLORS.gold : "rgba(244,242,238,0.35)"}`,
      textTransform: hot ? "uppercase" : "none",
    }}
  >
    {text}
  </div>
);

export const Board: React.FC<{ sceneId: string }> = ({ sceneId }) => {
  const s = SCENES.find((x) => x.id === sceneId);
  if (!s) throw new Error(`unknown scene ${sceneId}`);
  return (
    <AbsoluteFill style={{ background: COLORS.bg, fontFamily: FONT, color: COLORS.ink }}>
      {/* empty footage slot */}
      <AbsoluteFill
        style={{
          margin: 0,
          background:
            "repeating-linear-gradient(135deg, #131315 0 24px, #101012 24px 48px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 64,
          top: 72,
          width: 1792,
          height: 1008,
          boxSizing: "border-box" as const,
          paddingBottom: 250,
          border: `2px dashed ${COLORS.line}`,
          borderRadius: 18,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 18,
          color: COLORS.dim,
          textAlign: "center",
          padding: "0 120px",
        }}
      >
        <div style={{ fontFamily: MONO, fontSize: 26, letterSpacing: 4 }}>FOOTAGE SLOT 1792×1008 · {s.id}</div>
        <div style={{ fontSize: 40, color: "#b9b6af", lineHeight: 1.25 }}>{s.visual}</div>
        <div style={{ fontFamily: MONO, fontSize: 22, marginTop: 6 }}>
          footage 1792×1008 in a 72 px label strip · figures stay above the caption bar
        </div>
      </div>
      {/* lower-thirds, top-left, stacked */}
      <div style={{ position: "absolute", left: 64, top: 12, display: "flex", flexDirection: "row", gap: 12, alignItems: "center" }}>
        {s.labels.map((l) => (
          <Label key={l} text={l} hot={l === "SPED UP"} />
        ))}
      </div>
      {/* storyboard annotation (never in the final cut) */}
      <div
        style={{
          position: "absolute",
          right: 64,
          top: 14,
          fontFamily: MONO,
          fontSize: 18,
          color: COLORS.dim,
          textAlign: "right",
          lineHeight: 1.35,
        }}
      >
        STORYBOARD · not in the cut
        <br />
        {s.id} · {s.seconds} s · {s.criterion}
      </div>
      <Caption text={s.caption} />
    </AbsoluteFill>
  );
};

export const TitleCard: React.FC<{ hideCaption?: boolean }> = ({ hideCaption }) => (
  <AbsoluteFill style={{ background: COLORS.bg, fontFamily: FONT, color: COLORS.ink, alignItems: "center", justifyContent: "center" }}>
    <div style={{ fontFamily: MONO, fontSize: 28, letterSpacing: 8, color: COLORS.gold, marginBottom: 36 }}>STELLAR TESTNET · SOROBAN</div>
    <div style={{ fontSize: 156, fontWeight: 700, letterSpacing: -3 }}>Afterhours</div>
    <div style={{ fontSize: 48, color: "#cfccc5", marginTop: 26, maxWidth: 1400, textAlign: "center", lineHeight: 1.25 }}>
      Dollar exits for tokenized-fund shares, any day, any hour.
    </div>
    <div style={{ fontFamily: MONO, fontSize: 28, color: COLORS.dim, marginTop: 70 }}>
      Stellar testnet · labelled mocks (MOCKFUND, TESTUSD) · not audited
    </div>
    {hideCaption ? null : <Caption text="It's three in the morning on a Sunday." />}
  </AbsoluteFill>
);

export const OutroCard: React.FC<{ hideCaption?: boolean }> = ({ hideCaption }) => (
  <AbsoluteFill style={{ background: COLORS.bg, fontFamily: FONT, color: COLORS.ink, alignItems: "center", justifyContent: "center" }}>
    <div style={{ fontSize: 132, fontWeight: 700, letterSpacing: -3 }}>Afterhours</div>
    <div style={{ fontSize: 44, color: "#cfccc5", marginTop: 22, maxWidth: 1500, textAlign: "center", lineHeight: 1.28 }}>
      An LP-funded, issuer-authorized exit desk for tokenized funds on Stellar.
    </div>
    <div style={{ fontFamily: MONO, fontSize: 34, color: COLORS.ink, marginTop: 34 }}>github.com/Dotman-Bei/afterhours</div>
    <div style={{ fontFamily: MONO, fontSize: 26, color: COLORS.dim, marginTop: 56 }}>
      Testnet · labelled mocks · not audited, not production-ready
    </div>
    {hideCaption ? null : <Caption text="Any day, any hour. Built for Stellar Hacks: Full Orbit." />}
  </AbsoluteFill>
);
