import { type AmountFigure, type LpFigures, lpFigures } from "../data/figures";
import { type ReferenceRun, SETUP_LABEL } from "../data/reference-run";
import type { Beat } from "../data/types";
import { Cell, ExternalLink, Fact, Facts } from "./Cell";
import { explorerUrl, shortKey } from "./format";
import "./reference.css";

/** One recorded transaction: label, status (the refused exit shows its contract error), ledger and tx link. The run panel lists its transactions with it too. */
export function BeatRow({ beat }: { beat: Beat }) {
  const failed = beat.status === "FAILED";
  return (
    <li className="ref__beat" data-status={beat.status.toLowerCase()}>
      <span className="ref__label">{beat.label}</span>
      <span className={failed ? "status status--danger" : "status status--ok"}>
        {failed ? `Failed${beat.contractError === undefined ? "" : ` · ${beat.contractError.name} (code ${beat.contractError.code})`}` : "Success"}
      </span>
      <span className="ref__ledger">ledger {beat.ledger}</span>
      <ExternalLink href={explorerUrl("tx", beat.txHash)}>{shortKey(beat.txHash)}</ExternalLink>
    </li>
  );
}

/** A chapter row: its number (none for the setup) and title on the left third, its transactions on the right. */
function Group({ number, title, beats }: { number: number | undefined; title: string; beats: readonly Beat[] }) {
  return (
    <li className="ref__group">
      <div className="ref__heading">
        {number === undefined ? null : <span className="ref__number">{number}</span>}
        <h3 className="ref__title">{title}</h3>
      </div>
      <ol className="ref__beats">
        {beats.map((beat) => (
          <BeatRow key={beat.txHash} beat={beat} />
        ))}
      </ol>
    </li>
  );
}

/** A dollar amount: the two-decimal headline, and the exact recorded amount as small detail when the headline is rounded. */
export function Amount({ figure }: { figure: AmountFigure }) {
  return (
    <>
      <span className="amount">
        {figure.value} {figure.unit}
      </span>
      {figure.exact === undefined ? null : <span className="amount__exact">{figure.exact}</span>}
    </>
  );
}

/** The LP's result as ruled facts (`lpFigures`): the Reference run panel's last rows, and the run panel's LP tile. */
export function LpFacts({ figures }: { figures: LpFigures }) {
  return (
    <Facts>
      <Fact term="Deposited">
        <Amount figure={figures.deposited} />
      </Fact>
      <Fact term="Withdrawn">
        <Amount figure={figures.withdrawn} />
      </Fact>
      <Fact term="Profit">
        <Amount figure={figures.profit} />
      </Fact>
      <Fact term="Share value">
        {figures.shareValue.before} → {figures.shareValue.after} {figures.shareValue.unit}
      </Fact>
    </Facts>
  );
}

/**
 * The Reference run panel (spec section 8.3): the recorded run, never live. The setup ("Before the story",
 * unnumbered) comes first, then the story's nine chapters numbered 1 to 9 with the headings `npm run demo`
 * prints, then the LP's result with two-decimal amounts and the exact amounts as detail (spec section 8.6, A1 and A3).
 */
export function ReferencePanel({ run }: { run: ReferenceRun }) {
  return (
    <Cell panel="reference-run" name="Reference run" source={{ kind: "record", recordedAt: run.recordedAt }} className="ref">
      <p className="ref__summary">
        {run.transactions} transactions · ledgers {run.firstLedger} to {run.lastLedger}
      </p>
      <ol className="ref__groups">
        <Group number={undefined} title={SETUP_LABEL} beats={run.setup} />
        {run.chapters.map((chapter) => (
          <Group key={chapter.id} number={chapter.number} title={chapter.title} beats={chapter.beats} />
        ))}
      </ol>
      <div className="ref__result">
        <h3 className="ref__title">The LP&apos;s result</h3>
        <LpFacts figures={lpFigures(run.lpResult)} />
      </div>
    </Cell>
  );
}
