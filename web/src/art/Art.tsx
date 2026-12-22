import { useId } from "react";
import "./art.css";

/**
 * Original abstract imagery for the landing and the exit window (spec section 8.2, content rule 8).
 * Every picture is drawn here in SVG: no image files, no stock art, no third-party marks, nothing
 * traced from another site. All of it is decorative (`aria-hidden`); the words around it carry the meaning.
 */

interface ArtProps {
  className?: string | undefined;
}

/** A document-unique id prefix: two copies of one picture on a page must not share gradient ids. */
function useSvgId(name: string): (part: string) => string {
  const base = `${name}-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (part) => `${base}-${part}`;
}

function classes(name: string, extra: string | undefined): string {
  return extra === undefined ? `art art--${name}` : `art art--${name} ${extra}`;
}

/** Film grain over a picture: fractal noise, desaturated, at low opacity. */
function Grain({ id, opacity }: { id: string; opacity: number }) {
  return (
    <>
      <filter id={id} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer>
          <feFuncA type="linear" slope={opacity} />
        </feComponentTransfer>
      </filter>
    </>
  );
}

/** A metallic ring seen at an angle: a thick elliptical band with a lit inner edge and a soft shadow. */
function Ring({ id, cx, cy, rx, ry, tilt, band }: { id: (part: string) => string; cx: number; cy: number; rx: number; ry: number; tilt: number; band: number }) {
  return (
    <g transform={`rotate(${tilt} ${cx} ${cy})`}>
      <ellipse cx={cx + 18} cy={cy + ry + 26} rx={rx * 0.9} ry={band * 0.9} fill="#000" opacity="0.55" filter={`url(#${id("blur")})`} />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={`url(#${id("ring")})`} strokeWidth={band} />
      <ellipse cx={cx} cy={cy} rx={rx - band / 2 + 1} ry={ry - band / 2 + 1} fill="none" stroke="#8c8c8c" strokeOpacity="0.45" strokeWidth="1.5" />
      <ellipse cx={cx} cy={cy} rx={rx + band / 2 - 1} ry={ry + band / 2 - 1} fill="none" stroke="#000" strokeOpacity="0.6" strokeWidth="1.5" />
      <ellipse cx={cx} cy={cy} rx={rx + band / 4} ry={ry + band / 4} fill="none" stroke="#e6e6e6" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" pathLength={100} strokeDasharray="14 86" strokeDashoffset="-58" />
    </g>
  );
}

function RingDefs({ id }: { id: (part: string) => string }) {
  return (
    <>
      <linearGradient id={id("ring")} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#7a7a7a" />
        <stop offset="0.3" stopColor="#262626" />
        <stop offset="0.55" stopColor="#0c0c0c" />
        <stop offset="0.8" stopColor="#3a3a3a" />
        <stop offset="1" stopColor="#111" />
      </linearGradient>
      <filter id={id("blur")} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="14" />
      </filter>
    </>
  );
}

const ROLLS = [-260, -70, 120, 310, 500, 690];

/** The landing hero: dark ruled rolls running across the frame, a metallic ring resting on them, grain and a vignette. */
export function HeroArt({ className }: ArtProps) {
  const id = useSvgId("hero");
  return (
    <svg className={classes("hero", className)} viewBox="0 0 1440 700" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id("roll")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#040404" />
          <stop offset="0.3" stopColor="#2b2b2b" />
          <stop offset="0.45" stopColor="#4a4a4a" />
          <stop offset="0.6" stopColor="#262626" />
          <stop offset="1" stopColor="#020202" />
        </linearGradient>
        <pattern id={id("rule")} width="64" height="1000" patternUnits="userSpaceOnUse">
          <rect x="0" y="0" width="1" height="1000" fill="#000" opacity="0.55" />
          <rect x="1" y="0" width="1" height="1000" fill="#4a4a4a" opacity="0.25" />
        </pattern>
        <radialGradient id={id("vignette")} cx="0.5" cy="0.52" r="0.62">
          <stop offset="0" stopColor="#000" stopOpacity="0.5" />
          <stop offset="0.45" stopColor="#000" stopOpacity="0.15" />
          <stop offset="1" stopColor="#000" stopOpacity="0.85" />
        </radialGradient>
        <linearGradient id={id("top")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.9" />
          <stop offset="0.18" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <RingDefs id={id} />
        <Grain id={id("grain")} opacity={0.1} />
      </defs>
      <rect width="1440" height="700" fill="#000" />
      <g transform="rotate(22 720 350)">
        {ROLLS.map((y) => (
          <g key={y}>
            <rect x="-500" y={y} width="2440" height="150" rx="75" fill={`url(#${id("roll")})`} />
            <rect x="-500" y={y} width="2440" height="150" rx="75" fill={`url(#${id("rule")})`} />
            <rect x="-500" y={y + 46} width="2440" height="1" fill="#5a5a5a" opacity="0.35" />
            <rect x="-500" y={y + 150} width="2440" height="40" fill="#000" opacity="0.9" />
          </g>
        ))}
      </g>
      <g className="art__float">
        <Ring id={id} cx={900} cy={128} rx={54} ry={74} tilt={-14} band={13} />
      </g>
      <rect width="1440" height="700" fill={`url(#${id("vignette")})`} />
      <rect width="1440" height="700" fill={`url(#${id("top")})`} />
      <rect width="1440" height="700" filter={`url(#${id("grain")})`} />
    </svg>
  );
}

type Point = [number, number];
const lerp = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const pts = (list: Point[]): string => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

const PLATE_W = 300;
const PLATE_D = 104;
const PLATE_T = 22;
const PLATES = [560, 494, 428, 362, 296, 230, 164, 98];

/** One plate in a stack: a lit top face, two side faces and a bright top edge, turned by `turn` degrees. */
function Plate({ id, cy, turn, ruled }: { id: (part: string) => string; cy: number; turn: number; ruled: boolean }) {
  const cx = 380;
  const top: Point = [cx, cy - PLATE_D];
  const right: Point = [cx + PLATE_W, cy];
  const bottom: Point = [cx, cy + PLATE_D];
  const left: Point = [cx - PLATE_W, cy];
  const down = (p: Point): Point => [p[0], p[1] + PLATE_T];
  // A point on the top face: u runs from `top` towards `right`, v from `top` towards `left`.
  const at = (u: number, v: number): Point => [top[0] + u * (right[0] - top[0]) + v * (left[0] - top[0]), top[1] + u * (right[1] - top[1]) + v * (left[1] - top[1])];
  const grid: Array<[Point, Point]> = [];
  if (ruled) {
    const lo = 0.06;
    const hi = 0.94;
    for (let i = 0; i <= 12; i += 1) {
      const t = lo + ((hi - lo) * i) / 12;
      grid.push([at(t, lo), at(t, hi)], [at(lo, t), at(hi, t)]);
    }
  }
  return (
    <g transform={`rotate(${turn} ${cx} ${cy})`}>
      <polygon points={pts([top, right, bottom, left].map((p) => [p[0], p[1] + 30]))} fill="#000" opacity="0.6" filter={`url(#${id("soft")})`} />
      <polygon points={pts([left, bottom, down(bottom), down(left)])} fill={`url(#${id("side-l")})`} />
      <polygon points={pts([bottom, right, down(right), down(bottom)])} fill={`url(#${id("side-r")})`} />
      <polygon points={pts([top, right, bottom, left])} fill={`url(#${id("face")})`} />
      <polyline points={pts([left, bottom, right])} fill="none" stroke="#efece7" strokeOpacity="0.7" strokeWidth="1.2" />
      <polygon points={pts([lerp(top, bottom, 0.04), lerp(right, left, 0.03), lerp(bottom, top, 0.04), lerp(left, right, 0.03)])} fill="none" stroke="#d9d6d1" strokeOpacity="0.5" strokeWidth="1" />
      {grid.map(([a, b], i) => (
        <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#e9e6e1" strokeOpacity="0.55" strokeWidth="0.8" />
      ))}
    </g>
  );
}

/** A tall stack of brushed-metal plates on a warm grey ground, the top plate ruled into a grid. */
export function PlatesArt({ className }: ArtProps) {
  const id = useSvgId("plates");
  return (
    <svg className={classes("plates", className)} viewBox="0 0 720 475" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id("ground")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#dedbd6" />
          <stop offset="1" stopColor="#bdb8b1" />
        </linearGradient>
        <linearGradient id={id("face")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a9a6a1" />
          <stop offset="0.45" stopColor="#8d8a85" />
          <stop offset="1" stopColor="#6f6c68" />
        </linearGradient>
        <linearGradient id={id("side-l")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5d5a56" />
          <stop offset="1" stopColor="#7b7873" />
        </linearGradient>
        <linearGradient id={id("side-r")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4a4744" />
          <stop offset="1" stopColor="#2f2d2b" />
        </linearGradient>
        <filter id={id("soft")} x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <Grain id={id("grain")} opacity={0.12} />
      </defs>
      <rect width="720" height="475" fill={`url(#${id("ground")})`} />
      {PLATES.map((cy, i) => (
        <Plate key={cy} id={id} cy={cy} turn={i % 2 === 0 ? -2.5 : 2} ruled={i === PLATES.length - 1} />
      ))}
      <rect width="720" height="475" filter={`url(#${id("grain")})`} />
    </svg>
  );
}

/** A dark bell seen from below and to the side: a lit shoulder, a flared rim and a blue-grey mouth with its clapper. */
export function BellArt({ className }: ArtProps) {
  const id = useSvgId("bell");
  return (
    <svg className={classes("bell", className)} viewBox="0 0 720 512" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={id("ground")} cx="0.7" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#1d1d1d" />
          <stop offset="1" stopColor="#060606" />
        </radialGradient>
        <linearGradient id={id("body")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#060606" />
          <stop offset="0.38" stopColor="#262626" />
          <stop offset="0.55" stopColor="#5b5b5b" />
          <stop offset="0.66" stopColor="#2a2a2a" />
          <stop offset="1" stopColor="#080808" />
        </linearGradient>
        <linearGradient id={id("rim")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6d6d6d" />
          <stop offset="0.5" stopColor="#2e2e2e" />
          <stop offset="1" stopColor="#0b0b0b" />
        </linearGradient>
        <radialGradient id={id("mouth")} cx="0.55" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#3a4358" />
          <stop offset="0.6" stopColor="#1e2433" />
          <stop offset="1" stopColor="#0c0f16" />
        </radialGradient>
        <linearGradient id={id("clapper")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1a1a1a" />
          <stop offset="0.5" stopColor="#4a4a4a" />
          <stop offset="1" stopColor="#111" />
        </linearGradient>
        <Grain id={id("grain")} opacity={0.1} />
      </defs>
      <rect width="720" height="512" fill={`url(#${id("ground")})`} />
      <path d="M 400 -60 L 618 -60 C 622 60 640 150 690 210 C 746 278 784 320 792 410 L 226 410 C 234 320 272 278 328 210 C 378 150 396 60 400 -60 Z" fill={`url(#${id("body")})`} />
      <ellipse cx="509" cy="410" rx="282" ry="64" fill={`url(#${id("rim")})`} />
      <ellipse cx="509" cy="420" rx="258" ry="52" fill={`url(#${id("mouth")})`} />
      <rect x="484" y="300" width="50" height="78" rx="12" fill={`url(#${id("clapper")})`} />
      <ellipse cx="509" cy="378" rx="25" ry="9" fill="#2b2b2b" />
      <rect width="720" height="512" filter={`url(#${id("grain")})`} />
    </svg>
  );
}

/** A single metallic ring on a dark ground, for a filled dark cell. */
export function RingArt({ className }: ArtProps) {
  const id = useSvgId("ring");
  return (
    <svg className={classes("ring", className)} viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={id("ground")} cx="0.55" cy="0.4" r="0.75">
          <stop offset="0" stopColor="#1a1a1a" />
          <stop offset="1" stopColor="#000" />
        </radialGradient>
        <RingDefs id={id} />
        <Grain id={id("grain")} opacity={0.1} />
      </defs>
      <rect width="640" height="400" fill={`url(#${id("ground")})`} />
      <Ring id={id} cx={470} cy={150} rx={70} ry={94} tilt={-18} band={16} />
      <rect width="640" height="400" filter={`url(#${id("grain")})`} />
    </svg>
  );
}
