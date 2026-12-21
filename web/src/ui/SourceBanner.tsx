import type { ExitWindowModel, FallbackReason, PanelSource } from "../data/types";
import type { ExitWindowState } from "../hooks/useExitWindow";
import { formatTime, formatUtc, REASON_TEXT } from "./format";

const STATUS: Record<ExitWindowModel["status"], string> = { live: "Live", partial: "Partial", snapshot: "Snapshot" };

function sourcesOf(model: ExitWindowModel): PanelSource[] {
  return [
    model.identity.source,
    model.authorization.source,
    model.reserves.source,
    model.nav.source,
    model.shareValue.source,
    model.capacity.source,
    model.exits.source,
  ];
}

function reasonsOf(model: ExitWindowModel): FallbackReason[] {
  const found = new Set<FallbackReason>();
  for (const source of sourcesOf(model)) if (source.kind === "snapshot") found.add(source.reason);
  return [...found];
}

/** The ledger a live read saw; when nothing was live, the snapshot's recorded time and final ledger. */
function anchorOf(model: ExitWindowModel): { term: string; text: string } {
  for (const source of sourcesOf(model)) if (source.kind === "live") return { term: "Ledger", text: `ledger ${source.ledger}` };
  const first = model.identity.source;
  return first.kind === "snapshot"
    ? { term: "Recorded", text: `reference run of ${formatUtc(first.recordedAt)} · ledger ${first.finalLedger}` }
    : { term: "Ledger", text: `ledger ${first.ledger}` };
}

/** The Source banner: a four-cell strip on the black band. */
export function SourceBanner({ state }: { state: ExitWindowState }) {
  const { model, error, lastUpdated } = state;
  const status = model === undefined ? "Loading" : STATUS[model.status];
  const anchor = model === undefined ? { term: "Ledger", text: "Reading testnet…" } : anchorOf(model);
  const reasons = model === undefined ? [] : reasonsOf(model);
  return (
    <section className="banner" aria-label="Source" data-panel="source" data-source={status.toLowerCase()}>
      <div className="banner__cell">
        <h2 className="cell__name">Source</h2>
        <p className="banner__value">{status}</p>
      </div>
      <div className="banner__cell">
        <h2 className="cell__name">{anchor.term}</h2>
        <p className="banner__mono">{anchor.text}</p>
      </div>
      <div className="banner__cell">
        <h2 className="cell__name">Fallback</h2>
        {model === undefined ? (
          <p className="banner__mono">—</p>
        ) : reasons.length === 0 ? (
          <p className="banner__mono">None</p>
        ) : (
          <ul className="banner__reasons">
            {reasons.map((reason) => (
              <li key={reason}>
                <code>{reason}</code> {REASON_TEXT[reason]}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="banner__cell">
        <h2 className="cell__name">Updated</h2>
        <p className="banner__mono">{lastUpdated === undefined ? "—" : formatTime(lastUpdated)}</p>
        <p className="banner__note">{error === undefined ? "Refreshes every 30 s" : `Refreshes every 30 s · last refresh failed: ${error}`}</p>
      </div>
    </section>
  );
}
