/**
 * The exit window's words about what the page does on the network (spec sections 8 and 8.6). The
 * desk, exits and Reference run panels only read; the "Run the story" panel sends real testnet
 * transactions, and only when the visitor presses Run. Step 1.5 renders these strings and adds no
 * claims of its own; `test/run/copy.test.tsx` holds the page to them from the moment the run ships.
 */

/** The exit window's hero line, once the run panel ships (`Masthead`). */
export const APP_LEDE =
  "Read-only views of the reference exit desk on Stellar testnet: LP cash buys tokenized-fund shares at the published NAV, at any hour, while the fund's issuer authorizes the desk. Only the Run the story panel sends transactions, and only when you press Run.";

/** The mocks footer's line under the mocks disclosure, once the run panel ships (`Disclosure`). */
export const PAGE_NOTE =
  "The desk, exits and reference-run panels are read-only views of the reference desk. Only when you press Run does the Run the story panel send real testnet transactions, from throwaway keys held in memory in your own browser. No wallet is connected and nothing is stored. Each panel says whether it shows live testnet data or a recorded run.";

export const RUN_TITLE = "Run the story";

/** The run panel's disclosure, shown before Run. */
export const RUN_DISCLOSURE = "Creates a fresh mock fund and desk on testnet in your browser. Throwaway keys are held in memory only; nothing is stored.";

/** The run panel's label: testnet, and every party a labelled mock. */
export const RUN_LABEL = "Stellar testnet · labelled mocks";

export const RUN_ACTIONS = {
  run: "Run",
  cancel: "Cancel",
  again: "Run again",
  download: "Download the record",
  reference: "Show the recorded reference run",
} as const;

/** What the panel says when a run stops (`RunFailure.reason`), then why it shows the recorded run instead. */
export function fallbackOffer(reason: string): string {
  return `${reason} The recorded reference run of the same story is shown instead; it is not this run.`;
}
