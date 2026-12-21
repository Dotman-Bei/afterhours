/** The desk's `DeskError` codes; `test/desk/errors.test.ts` checks this against `contracts/desk/src/errors.rs`. */
export const DESK_ERRORS = {
  1: "ConfigInvalid",
  2: "InvalidAmount",
  3: "DeskNotAuthorized",
  4: "SellerNotAuthorized",
  5: "NavUnavailable",
  6: "NavInvalid",
  7: "NavStale",
  8: "NavMoved",
  9: "InsufficientCash",
  10: "SlippageExceeded",
  11: "ZeroOutput",
  12: "InsufficientShares",
  13: "InsufficientInventory",
  14: "UnknownRedemption",
  15: "NotYetDue",
  16: "AlreadyOverdue",
  17: "MathOverflow",
} as const;

export type DeskErrorCode = keyof typeof DESK_ERRORS;
export type DeskErrorName = (typeof DESK_ERRORS)[DeskErrorCode];

/** The nav-feed's `NavFeedError` codes. */
export const NAV_FEED_ERRORS = { 1: "InvalidPrice", 2: "InvalidDecimals" } as const;

function isDeskErrorCode(code: number): code is DeskErrorCode {
  return Object.hasOwn(DESK_ERRORS, code);
}

/** The name of a desk error code, or `undefined` for a code the desk does not define. */
export function deskErrorName(code: number): DeskErrorName | undefined {
  return isDeskErrorCode(code) ? DESK_ERRORS[code] : undefined;
}

/** The code of a desk error name. */
export function deskErrorCode(name: DeskErrorName): number {
  const found = Object.entries(DESK_ERRORS).find(([, value]) => value === name);
  if (found === undefined) throw new Error(`unknown desk error ${name}`);
  return Number(found[0]);
}

/** Parses `Name = N,` variants out of a Rust `#[contracterror]` enum's source. */
export function parseRustErrorEnum(source: string, enumName: string): Map<number, string> {
  const body = new RegExp(`pub enum ${enumName}\\s*\\{([^}]*)\\}`).exec(source)?.[1];
  if (body === undefined) throw new Error(`enum ${enumName} not found`);
  const codes = new Map<number, string>();
  for (const match of body.matchAll(/(\w+)\s*=\s*(\d+)\s*,/g)) {
    const [, name, code] = match;
    if (name !== undefined && code !== undefined) codes.set(Number(code), name);
  }
  return codes;
}
