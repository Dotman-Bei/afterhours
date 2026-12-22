import type { ReactNode } from "react";
import type { PanelSource } from "../data/types";
import { formatUtc, sourceLine, sourceTag } from "./format";
import "./cell.css";

export type Tone = "black" | "white" | "paper" | "ink";

/** A full-bleed band; its tone sets the hairline, label, meta and status colours of every cell inside it. */
export function Band({ tone, label, children }: { tone: Tone; label: string; children: ReactNode }) {
  return (
    <section className={`band band--${tone}`} aria-label={label}>
      {children}
    </section>
  );
}

/** A panel that always shows the recorded reference run (spec section 8.3): tagged Snapshot, with no fallback reason. */
export interface RecordSource {
  kind: "record";
  recordedAt: string;
}

interface CellProps {
  /** Stable id (`data-panel`) used by the tests and the visual check. */
  panel: string;
  /** The panel's name, shown top left. */
  name: string;
  /** `undefined` until the first load finishes; `"static"` for content that never changes; a `RecordSource` for the recorded run. */
  source: PanelSource | RecordSource | "static" | undefined;
  /** An optional warning state (`data-state`), such as `stale` or `revoked`. */
  state?: string | undefined;
  className?: string | undefined;
  children: ReactNode;
}

/** One ruled cell: the panel name top left, its source tag top right, then the source line and the body. */
export function Cell({ panel, name, source, state, className, children }: CellProps) {
  let tag: string;
  let meta: string | undefined;
  if (source === "static") tag = "Static";
  else if (source?.kind === "record") {
    tag = "Snapshot";
    meta = `Snapshot · reference run of ${formatUtc(source.recordedAt)}`;
  } else {
    tag = sourceTag(source);
    meta = source === undefined ? "Reading testnet…" : sourceLine(source);
  }
  return (
    <article
      className={className === undefined ? "cell" : `cell ${className}`}
      data-panel={panel}
      data-source={tag.toLowerCase()}
      data-state={state}
      aria-label={name}
    >
      <header className="cell__head">
        <h2 className="cell__name">{name}</h2>
        <span className="cell__tag">{tag}</span>
      </header>
      {meta === undefined ? null : <p className="cell__meta">{meta}</p>}
      <div className="cell__body">{children}</div>
    </article>
  );
}

/** A headline figure with an optional small unit. */
export function Figure({ value, unit }: { value: string; unit?: string | undefined }) {
  return (
    <p className="figure">
      <span className="figure__value">{value}</span>
      {unit === undefined ? null : <span className="figure__unit">{unit}</span>}
    </p>
  );
}

export function Facts({ children }: { children: ReactNode }) {
  return <dl className="facts">{children}</dl>;
}

/** One ruled term/value row. */
export function Fact({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="fact">
      <dt>{term}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** An explorer link: always a new tab (spec section 8, user flows). */
export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="link" href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

/** The reference's outline pill button. */
export function PillButton({ onClick, disabled = false, children }: { onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button type="button" className="pill" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}
