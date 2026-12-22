import { SimulationFailed, SubmitFailed, TxFailed } from "./shared";
import { WasmMismatch } from "./wasm";

/** Why a browser run stopped (spec section 8.6). Every one of them makes the panel offer the recorded reference run instead. */
export type FailureKind = "wasm" | "friendbot" | "network" | "rejected" | "story" | "evidence" | "cancelled";

export interface RunFailure {
  kind: FailureKind;
  /** One sentence for the panel, in plain words. */
  reason: string;
  /** The underlying error's message, for the panel's details. */
  detail: string;
}

export const FAILURE_TEXT: Record<FailureKind, string> = {
  wasm: "The page could not load the committed contract code, or it did not match wasm/SHA256SUMS.",
  friendbot: "Friendbot did not fund the throwaway testnet accounts.",
  network: "The browser could not reach the Stellar testnet RPC or Friendbot in time.",
  rejected: "Stellar testnet refused or failed a transaction the story needs.",
  story: "A step of the story did not turn out as the demo requires.",
  evidence: "The finished run did not pass the demo's evidence checks, so it is not shown as a success.",
  cancelled: "You cancelled the run.",
};

/** The visitor pressed Cancel (or left the page) while the run was going. */
export class RunCancelled extends Error {
  constructor() {
    super("the run was cancelled");
    this.name = "RunCancelled";
  }
}

/** A network call did not answer in time. */
export class RunTimeout extends Error {
  constructor(
    readonly what: string,
    readonly ms: number,
  ) {
    super(`${what} did not answer within ${ms / 1000} s`);
    this.name = "RunTimeout";
  }
}

/** The finished run failed the evidence gate `npm run demo -- --record` applies. */
export class EvidenceFailed extends Error {
  constructor(readonly problems: string[]) {
    super(`the run did not pass the evidence gate: ${problems.join("; ")}`);
    this.name = "EvidenceFailed";
  }
}

const messageOf = (error: unknown): string => {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null && typeof (error as { message?: unknown }).message === "string") return (error as { message: string }).message;
  return String(error);
};

/** A JSON-RPC error object, which the SDK throws as is when the RPC refuses a request. */
const isRpcError = (error: unknown): boolean =>
  typeof error === "object" && error !== null && !(error instanceof Error) && typeof (error as { code?: unknown }).code === "number" && typeof (error as { message?: unknown }).message === "string";

function kindOf(error: unknown, aborted: boolean): FailureKind {
  if (aborted || error instanceof RunCancelled) return "cancelled";
  if (error instanceof WasmMismatch) return "wasm";
  if (error instanceof EvidenceFailed) return "evidence";
  const message = messageOf(error);
  // fundAccount's own error: an HTTP answer is Friendbot refusing; anything else is the browser not reaching it (offline, CORS).
  if (message.startsWith("Friendbot could not fund")) return /: HTTP \d{3}:/.test(message) ? "friendbot" : "network";
  if (error instanceof SubmitFailed || error instanceof TxFailed || error instanceof SimulationFailed || isRpcError(error)) return "rejected";
  // fetch's network error (CORS included) is a TypeError; the SDK's HTTP client reports a status or a timeout.
  if (error instanceof RunTimeout || error instanceof TypeError) return "network";
  if (error instanceof Error && (/^Request failed with status code \d{3}$/.test(message) || /^timeout of \d+ms exceeded$/.test(message))) return "network";
  return "story";
}

/** The panel's account of why a run stopped. `aborted` is the run's AbortSignal state: a cancelled run reads as cancelled whatever error it ended in. */
export function failureOf(error: unknown, aborted: boolean): RunFailure {
  const kind = kindOf(error, aborted);
  return { kind, reason: FAILURE_TEXT[kind], detail: messageOf(error) };
}
