import { useMemo } from "react";
import { liveLoader } from "./data/load";
import { bundledReferenceRun } from "./data/reference-run";
import { bundledSnapshot } from "./data/snapshot";
import type { ExitWindowModel } from "./data/types";
import { useExitWindow } from "./hooks/useExitWindow";
import type { StartRun } from "./hooks/useStoryRun";
import { RUN_ANCHOR } from "./routes";
import { RUN_TITLE } from "./run/copy";
import { Band, Cell } from "./ui/Cell";
import { AuthorizationPanel, IdentityPanel } from "./ui/DeskPanels";
import { Disclosure } from "./ui/Disclosure";
import { ExitsPanel } from "./ui/ExitsPanel";
import { CapacityPanel, NavPanel, ReservesPanel, ShareValuePanel } from "./ui/FigurePanels";
import { Masthead } from "./ui/Masthead";
import { ReferencePanel } from "./ui/ReferencePanel";
import { RunPanel } from "./ui/RunPanel";
import { SourceBanner } from "./ui/SourceBanner";

type Load = () => Promise<ExitWindowModel>;

/** The Reference run panel's anchor: a stopped run offers it. */
const REFERENCE_ANCHOR = "reference-run";

function defaultLoad(): Load | undefined {
  const snapshot = bundledSnapshot();
  return snapshot === undefined ? undefined : liveLoader(snapshot);
}

/**
 * The exit window at `/app/` (mounted by `app-main.tsx`). `load` defaults to live testnet reads with the bundled reference run as the
 * fallback; `start` to the browser run on testnet (spec section 8.6), which starts only when the visitor presses Run.
 */
export function App({ load, start }: { load?: Load; start?: StartRun }) {
  const loader = useMemo(() => load ?? defaultLoad(), [load]);
  return loader === undefined ? <NoReferenceRun /> : <ExitWindow load={loader} start={start} />;
}

function ExitWindow({ load, start }: { load: Load; start: StartRun | undefined }) {
  const state = useExitWindow(load);
  const run = useMemo(() => bundledReferenceRun(), []);
  const { model } = state;
  return (
    <>
      <Masthead onRefresh={state.refresh} refreshing={state.loading} runLink />
      <main>
        <Band tone="black" label="Status">
          <SourceBanner state={state} />
        </Band>
        <Band tone="white" label="Desk">
          <div className="grid grid--2">
            <IdentityPanel model={model} />
            <AuthorizationPanel model={model} />
          </div>
        </Band>
        <Band tone="paper" label="Figures">
          <div className="grid grid--3">
            <NavPanel model={model} />
            <ShareValuePanel model={model} />
            <CapacityPanel model={model} />
          </div>
          <div className="grid">
            <ReservesPanel model={model} />
          </div>
        </Band>
        <Band tone="black" label="Exits">
          <div className="grid">
            <ExitsPanel model={model} />
          </div>
        </Band>
        <Band tone="paper" label={RUN_TITLE} id={RUN_ANCHOR}>
          <div className="grid">
            <RunPanel start={start} reference={run === undefined ? undefined : `#${REFERENCE_ANCHOR}`} />
          </div>
        </Band>
        {run === undefined ? null : (
          <Band tone="white" label="Reference run" id={REFERENCE_ANCHOR}>
            <div className="grid">
              <ReferencePanel run={run} />
            </div>
          </Band>
        )}
      </main>
      <Disclosure />
    </>
  );
}

/** Before the first recorded reference run there is nothing to fall back on, so the page says so instead of going blank. */
function NoReferenceRun() {
  return (
    <>
      <Masthead />
      <main>
        <Band tone="white" label="Status">
          <div className="grid">
            <Cell panel="source" name="Source" source="static">
              <p className="figure">No reference run is bundled yet.</p>
              <p className="note">
                Record one with <code>npm run demo -- --record</code>, then rebuild this page.
              </p>
            </Cell>
          </div>
        </Band>
      </main>
      <Disclosure />
    </>
  );
}
