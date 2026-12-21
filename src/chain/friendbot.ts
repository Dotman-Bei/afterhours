/** The `fetch` signature Friendbot funding needs; tests pass a fake. */
export type FetchLike = (url: string) => Promise<{ ok: boolean; status: number; text(): Promise<string> }>;

export interface FundOptions {
  attempts?: number;
  /** Milliseconds to wait before retry `n` (1-based). */
  backoffMs?: (attempt: number) => number;
}

/**
 * Funds `address` with testnet XLM through Friendbot. An account that already exists counts as
 * funded. Network errors and 5xx/429 answers are retried with backoff.
 */
export async function fundAccount(
  fetchFn: FetchLike,
  friendbotUrl: string,
  address: string,
  options: FundOptions = {},
): Promise<"funded" | "already-funded"> {
  const attempts = options.attempts ?? 4;
  const backoffMs = options.backoffMs ?? ((n: number) => 1_000 * 2 ** (n - 1));
  const url = `${friendbotUrl}?addr=${encodeURIComponent(address)}`;
  let lastError = "";
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetchFn(url);
      if (response.ok) return "funded";
      const body = await response.text();
      if (response.status === 400 && /already exist|op_already_exists|createAccountAlreadyExist/i.test(body)) {
        return "already-funded";
      }
      lastError = `HTTP ${response.status}: ${body.slice(0, 200)}`;
      if (response.status < 500 && response.status !== 429) break;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    if (attempt < attempts) await new Promise((resolve) => setTimeout(resolve, backoffMs(attempt)));
  }
  throw new Error(`Friendbot could not fund ${address}: ${lastError}`);
}
