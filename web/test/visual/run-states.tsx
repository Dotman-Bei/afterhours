import "@fontsource-variable/inter";
import "@fontsource/roboto-mono/400.css";
import "../../src/styles/tokens.css";
import "../../src/styles/base.css";
import reference from "../../../deployments/testnet.json";
import transcript from "../../../docs/evidence/demo-run-testnet.md?raw";
import type { StartRun } from "../../src/hooks/useStoryRun";
import { mount } from "../../src/mount";
import { RUN_TITLE } from "../../src/run/copy";
import { RunCancelled } from "../../src/run/failure";
import { browserRun } from "../../src/run/shared";
import { Band } from "../../src/ui/Cell";
import { RunPanel } from "../../src/ui/RunPanel";
import { recordedEvents } from "../support/run-events";

/**
 * The visual check's page for the two run states no offline gate can reach on testnet: a run part-way
 * through (`?state=running`: transactions confirmed, each with its link) and a run that passed
 * (`?state=done`). Served by the dev server only; it is not a build input and never ships. Both replay
 * the committed must-have reference run (`deployments/testnet.json`, recorded by `npm run demo -- --record`)
 * through the panel's own hook and state machine. Nothing is sent: this engine only emits events.
 */
const record = browserRun(reference as unknown as Parameters<typeof browserRun>[0], transcript, `${location.origin}${location.pathname}`, navigator.userAgent);
const until = new URLSearchParams(location.search).get("state") === "running" ? "freeze-b" : undefined;

const start: StartRun = (emit, signal) => {
  for (const event of recordedEvents(record, until)) emit(event);
  if (until === undefined) return Promise.resolve();
  return new Promise<void>((_, reject) => signal.addEventListener("abort", () => reject(new RunCancelled()), { once: true }));
};

mount(
  <main>
    <Band tone="paper" label={RUN_TITLE} id="run">
      <div className="grid">
        <RunPanel start={start} />
      </div>
    </Band>
  </main>,
);
