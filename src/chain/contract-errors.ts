import { StrKey, xdr } from "@stellar/stellar-sdk";

/** Where a decoded contract error came from. */
export type ErrorSource = "simulation" | "tx-diagnostics" | "resimulation";

export interface DecodedContractError {
  code: number;
  source: ErrorSource;
}

/** The first `Error(Contract, #N)` in a host error string (simulation errors print the top-level error first). */
export function contractErrorFromText(text: string): number | undefined {
  const match = /Error\(Contract, #(\d+)\)/.exec(text);
  return match?.[1] === undefined ? undefined : Number(match[1]);
}

/** The code of a contract-type `ScError` carried in an `ScVal`, if it is one. */
function contractCode(value: xdr.ScVal): number | undefined {
  if (value.type !== "scvError") return undefined;
  return value.error.type === "sceContract" ? value.error.contractCode : undefined;
}

/** The C-strkey of an event's contract, if it has one. */
export function eventContractId(event: xdr.ContractEvent): string | undefined {
  return event.contractId === null ? undefined : StrKey.encodeContract(event.contractId.toBytes());
}

/**
 * The contract error code carried by diagnostic events: the last event whose first topic is the
 * symbol `error` and whose other topics hold a contract-type `ScError`. With `contractId`, only that
 * contract's events count (a token's own failure inside a `try_` call is ignored).
 */
export function contractErrorFromDiagnostics(
  events: readonly xdr.DiagnosticEvent[],
  contractId?: string,
): number | undefined {
  let found: number | undefined;
  for (const diagnostic of events) {
    const event = diagnostic.event;
    if (contractId !== undefined && eventContractId(event) !== contractId) continue;
    const [first, ...rest] = event.body.v0.topics;
    if (first === undefined || first.type !== "scvSymbol" || first.sym.toString() !== "error") continue;
    for (const topic of rest) {
      const code = contractCode(topic);
      if (code !== undefined) found = code;
    }
  }
  return found;
}

/** Diagnostic events of a finished transaction: the RPC's `diagnosticEventsXdr`, else those in its v4 meta. */
export function diagnosticEventsOf(response: {
  diagnosticEventsXdr?: xdr.DiagnosticEvent[];
  resultMetaXdr?: xdr.TransactionMeta;
}): xdr.DiagnosticEvent[] {
  if (response.diagnosticEventsXdr !== undefined && response.diagnosticEventsXdr.length > 0) {
    return response.diagnosticEventsXdr;
  }
  const meta = response.resultMetaXdr;
  if (meta !== undefined && meta.type === "v4") return meta.v4.diagnosticEvents;
  return [];
}

/** Contract events a transaction emitted: the per-operation events in its v4 meta (empty for other metas). */
export function contractEventsOf(response: { resultMetaXdr?: xdr.TransactionMeta }): xdr.ContractEvent[] {
  const meta = response.resultMetaXdr;
  if (meta === undefined || meta.type !== "v4") return [];
  return meta.v4.operations.flatMap((operation) => operation.events);
}
