import { amountFigure, exactAmount, lpFigures } from "../data/figures";
import { type StartRun, startInBrowser, useStoryRun } from "../hooks/useStoryRun";
import { fallbackOffer, RUN_ACTIONS, RUN_DISCLOSURE, RUN_LABEL, RUN_TITLE } from "../run/copy";
import { downloadRecord } from "../run/download";
import type { RunFailure } from "../run/failure";
import type { RunState, RunStep, StepState } from "../run/machine";
import type { RunSummary } from "../run/summary";
import { EditorialTile, PillLink, Tiles } from "../site/blocks";
import { Cell, PillButton, type RunSource } from "./Cell";
import { formatUtc } from "./format";
import { BeatRow, LpFacts } from "./ReferencePanel";
import "./run.css";

/** Each step's state as the step list words it. */
export const STEP_TEXT: Record<StepState, string> = {
  pending: "Pending",
  running: "Running",
  success: "Success",
  "failed-as-expected": "Failed as expected",
  failed: "Failed",
};

/** The panel's state as one word (`data-state`): the run states of spec section 8.6, with Cancel's two moments told apart. */
export type PanelState = "idle" | "running" | "cancelling" | "done" | "failed" | "cancelled";

export function panelState(state: RunState): PanelState {
  if (state.status === "running") return state.cancelling ? "cancelling" : "running";
  if (state.status === "failed") return state.failure.kind === "cancelled" ? "cancelled" : "failed";
  return state.status;
}

/** The cell's tag: Ready before Run, Live while the run sends and once it passed, Failed or Cancelled after a stop. Never Live for a failed run. */
function sourceOf(state: RunState): RunSource {
  const tag = state.status === "idle" ? "Ready" : state.status === "failed" ? (state.failure.kind === "cancelled" ? "Cancelled" : "Failed") : "Live";
  return { kind: "run", tag, line: RUN_LABEL };
}

/** The one-line account of the run under the actions, announced as it changes. */
function statusLine(state: RunState): string {
  if (state.status === "running") {
    if (state.cancelling) return "Cancelling…";
    const step = state.steps.find((row) => row.state === "running");
    if (step === undefined) return "Loading the committed contract code…";
    return `Running · ${step.number === undefined ? step.title : `${step.number} · ${step.title}`}`;
  }
  if (state.status === "done") return `${state.summary.transactions} transactions · recorded ${formatUtc(state.summary.recordedAt)}`;
  return "";
}

/**
 * One step row: its number (none for the setup), title and state on the left third, its transactions on the right as they confirm.
 * In a run the visitor cancelled, the step Cancel interrupted reads Cancelled, in grey: the machine ends it failed, but nothing went wrong.
 */
function StepRow({ step, cancelled }: { step: RunStep; cancelled: boolean }) {
  const stopped = cancelled && step.state === "failed";
  return (
    <li className="run__step" data-state={step.state}>
      <div className="run__heading">
        {step.number === undefined ? null : <span className="run__number">{step.number}</span>}
        <h3 className="run__title">{step.title}</h3>
        <span className={`status run__mark run__mark--${stopped ? "cancelled" : step.state}`}>{stopped ? "Cancelled" : STEP_TEXT[step.state]}</span>
      </div>
      {step.beats.length === 0 ? null : (
        <ol className="ref__beats">
          {step.beats.map((beat) => (
            <BeatRow key={beat.txHash} beat={beat} />
          ))}
        </ol>
      )}
    </li>
  );
}

/** A finished run's result, read only from its own record (`summaryOf`). */
function Result({ summary }: { summary: RunSummary }) {
  const payout = amountFigure(summary.exit.payout, "TESTUSD");
  const unaffected = amountFigure(summary.unaffected.payout, "TESTUSD");
  const lp = lpFigures(summary.lp);
  return (
    <div className="run__result">
      <Tiles columns={2}>
        <EditorialTile source="Holder A's exit" category={payout.unit} title={payout.value} link={{ label: "Exit transaction", href: summary.exit.url }}>
          <p>
            {exactAmount(summary.exit.shares)} shares at NAV {exactAmount(summary.exit.nav)} · ledger {summary.exit.ledger}
          </p>
          {payout.exact === undefined ? null : <p className="amount__exact">{payout.exact}</p>}
        </EditorialTile>
        <EditorialTile source="The frozen holder's exit" category="Refused" title={summary.refused.name} link={{ label: "Refused transaction", href: summary.refused.url }}>
          <p className="status status--danger">
            Failed on-chain · code {summary.refused.code} · ledger {summary.refused.ledger}
          </p>
        </EditorialTile>
        <EditorialTile source="Holder C, unaffected" category={unaffected.unit} title={unaffected.value} link={{ label: "Exit transaction", href: summary.unaffected.url }}>
          <p>
            {exactAmount(summary.unaffected.shares)} shares · ledger {summary.unaffected.ledger}
          </p>
          {unaffected.exact === undefined ? null : <p className="amount__exact">{unaffected.exact}</p>}
        </EditorialTile>
        <EditorialTile source="The LP's result" category={lp.profit.unit} title={lp.profit.value} link={{ label: "Withdrawal transaction", href: summary.lp.url }}>
          <LpFacts figures={lp} />
        </EditorialTile>
      </Tiles>
      <p className="run__desk">
        <PillLink href={summary.desk.url}>This run&apos;s desk contract</PillLink>
      </p>
    </div>
  );
}

/** A stopped run: the reason, the offer of the recorded reference run (labelled as not this run), and the error's own words. */
function Stopped({ failure }: { failure: RunFailure }) {
  return (
    <div className="run__failure" data-failure={failure.kind} role={failure.kind === "cancelled" ? "status" : "alert"}>
      <p className="run__reason">{fallbackOffer(failure.reason)}</p>
      {failure.detail === "" ? null : <p className="run__detail">{failure.detail}</p>}
    </div>
  );
}

/**
 * The "Run the story" panel (spec section 8.6): runs the story's nine chapters live on Stellar testnet
 * from this browser, only when the visitor presses Run. `start` is the engine (tests and the visual
 * check pass their own); `reference` is the Reference run panel's anchor, offered when a run stops.
 */
export function RunPanel({ start = startInBrowser, reference }: { start?: StartRun; reference?: string | undefined }) {
  const story = useStoryRun(start);
  const { state } = story;
  const line = statusLine(state);
  const cancelled = state.status === "failed" && state.failure.kind === "cancelled";
  return (
    <Cell panel="run" name={RUN_TITLE} source={sourceOf(state)} state={panelState(state)} className="run">
      <div className="run__intro">
        <p className="run__disclosure">{RUN_DISCLOSURE}</p>
        <div className="run__actions">
          {state.status === "idle" ? (
            <PillButton variant="solid" onClick={story.run}>
              {RUN_ACTIONS.run}
            </PillButton>
          ) : null}
          {state.status === "running" ? (
            <PillButton onClick={story.cancel} disabled={!story.canCancel}>
              {RUN_ACTIONS.cancel}
            </PillButton>
          ) : null}
          {state.status === "done" ? (
            <PillButton variant="solid" onClick={() => downloadRecord(state.record)}>
              {RUN_ACTIONS.download}
            </PillButton>
          ) : null}
          {state.status === "failed" && reference !== undefined ? (
            <PillLink href={reference} variant="solid">
              {RUN_ACTIONS.reference}
            </PillLink>
          ) : null}
          {state.status === "done" || state.status === "failed" ? <PillButton onClick={story.run}>{RUN_ACTIONS.again}</PillButton> : null}
        </div>
        <p className="run__status" role="status">
          {line}
        </p>
      </div>
      {state.status === "failed" ? <Stopped failure={state.failure} /> : null}
      {state.status === "done" ? <Result summary={state.summary} /> : null}
      <ol className="run__steps">
        {state.steps.map((step) => (
          <StepRow key={step.step} step={step} cancelled={cancelled} />
        ))}
      </ol>
    </Cell>
  );
}
