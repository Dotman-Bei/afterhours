/** The reference-run snapshot the page bundles (`deployments/testnet.json`, schema afterhours.reference-run/v1). */
export interface Snapshot {
  recordedAt: string;
  rpcUrl: string;
  networkPassphrase: string;
  deployedLedger: number;
  finalLedger: number;
  contracts: { desk: string; navFeed: string; fundSac: string; dollarSac: string };
  assets: { fund: AssetInfo; dollar: AssetInfo };
  params: Params;
  exits: ExitRow[];
  finalState: { desk: DeskBooks; nav: Nav; deskAuthorized: boolean };
  /** Every recorded transaction of the run, in order, setup included. */
  beats: Beat[];
  lpResult: LpResult;
}

export interface AssetInfo {
  code: string;
  issuer: string;
}

export interface Params {
  feeBps: number;
  /** Seconds. */
  maxNavAge: number;
  maxNavChangeBps: number;
  /** Seconds. */
  maxSettleDelay: number;
}

/** The desk's internal books, in 7-decimal base units. */
export interface DeskBooks {
  cash: bigint;
  inventory: bigint;
  receivables: bigint;
  overdue: bigint;
  lpSupply: bigint;
}

export interface Nav {
  /** 7-decimal fixed point: 10000000n is 1.0. */
  price: bigint;
  /** Unix seconds. */
  timestamp: number;
}

export type RowSource = "live" | "snapshot";

export interface ExitRow {
  seller: string;
  shares: bigint;
  payout: bigint;
  nav: bigint;
  txHash: string;
  ledger: number;
  closedAt: string;
  source: RowSource;
}

/** One recorded transaction of a reference run (`beats` in `deployments/*.json`). */
export interface Beat {
  id: string;
  label: string;
  status: "SUCCESS" | "FAILED";
  txHash: string;
  ledger: number;
  closedAt: string;
  /** On a refused beat: the desk's contract error, decoded from the failed transaction or by re-simulation. */
  contractError?: { code: number; name: string; source: string };
}

/** The reference run's LP outcome in 7-decimal base units (`lpResult` in `deployments/testnet.json`). */
export interface LpResult {
  deposited: bigint;
  withdrawn: bigint;
  profit: bigint;
  /** Dollars per whole LP share before the first exit and after settlement. */
  shareValueBefore: bigint;
  shareValueAfter: bigint;
}

/** Why a panel shows the snapshot instead of live data. */
export type FallbackReason = "rpc-unreachable" | "contract-missing" | "events-expired";

export type PanelSource = { kind: "live"; ledger: number } | { kind: "snapshot"; recordedAt: string; finalLedger: number; reason: FallbackReason };

export interface Panel<T> {
  source: PanelSource;
  data: T;
}

export interface ExitWindowModel {
  /** live: every panel live; partial: some on the snapshot; snapshot: all on the snapshot. */
  status: "live" | "partial" | "snapshot";
  identity: Panel<{ desk: string; network: "testnet"; fund: AssetInfo & { sac: string }; dollar: AssetInfo & { sac: string }; params: Params }>;
  authorization: Panel<{ authorized: boolean }>;
  reserves: Panel<DeskBooks & { inventoryValue: bigint; totalAssets: bigint }>;
  nav: Panel<Nav & { ageSeconds: number; stale: boolean; maxNavAge: number }>;
  /** Dollars per whole LP share in base units; `undefined` when the LP supply is 0 (shown as "–"). */
  shareValue: Panel<{ value: bigint | undefined }>;
  /** The most fund shares (base units) the desk can buy right now. */
  capacity: Panel<{ shares: bigint }>;
  /** The last 20 exits, newest first; each row carries its own source. */
  exits: Panel<{ rows: ExitRow[] }>;
}
