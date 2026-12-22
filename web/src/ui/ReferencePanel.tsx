import type { ReferenceRun } from "../data/reference-run";
import type { Beat } from "../data/types";
import { amount } from "../landing/content";
import { Cell, ExternalLink, Fact, Facts } from "./Cell";
import { explorerUrl, shortKey } from "./format";
import "./reference.css";

/** One recorded transaction: label, status (the refused exit shows its contract error), ledger and tx link. */
function BeatRow({ beat }: { beat: Beat }) {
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

function Group({ step, title, beats }: { step: string; title: string; beats: readonly Beat[] }) {
  return (
    <li className="ref__group">
      <div className="ref__heading">
        <span className="ref__step">{step}</span>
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

/**
 * The Reference run panel (spec section 8.3): the recorded run, never live. The setup beats come first,
 * then the story's nine chapters with the headings `npm run demo` prints, then the LP's result.
 */
export function ReferencePanel({ run }: { run: ReferenceRun }) {
  const { lpResult } = run;
  return (
    <Cell panel="reference-run" name="Reference run" source={{ kind: "record", recordedAt: run.recordedAt }} className="ref">
      <p className="ref__summary">
        {run.transactions} transactions · ledgers {run.deployedLedger} to {run.finalLedger}
      </p>
      <ol className="ref__groups">
        <Group step="Step 1" title="Setup (mocks)" beats={run.setup} />
        {run.chapters.map((chapter) => (
          <Group key={chapter.id} step={`Step ${chapter.step}`} title={chapter.title} beats={chapter.beats} />
        ))}
      </ol>
      <div className="ref__result">
        <h3 className="ref__title">The LP&apos;s result</h3>
        <Facts>
          <Fact term="Deposited">{amount(lpResult.deposited)} TESTUSD</Fact>
          <Fact term="Withdrawn">{amount(lpResult.withdrawn)} TESTUSD</Fact>
          <Fact term="Profit">{amount(lpResult.profit)} TESTUSD</Fact>
          <Fact term="Share value">
            {amount(lpResult.shareValueBefore)} → {amount(lpResult.shareValueAfter)} TESTUSD
          </Fact>
        </Facts>
      </div>
    </Cell>
  );
}
