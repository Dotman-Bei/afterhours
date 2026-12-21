import { PillButton } from "./Cell";
import "./masthead.css";

/** The black header bar and hero. Without `onRefresh` (nothing to refresh) the button is hidden. */
export function Masthead({ onRefresh, refreshing = false }: { onRefresh?: (() => void) | undefined; refreshing?: boolean }) {
  return (
    <header className="masthead band band--black">
      <div className="masthead__bar">
        <span className="masthead__mark">Afterhours</span>
        <div className="masthead__actions">
          <span className="masthead__net">Testnet</span>
          {onRefresh === undefined ? null : (
            <PillButton onClick={onRefresh} disabled={refreshing}>
              {refreshing ? "Refreshing…" : "Refresh"}
            </PillButton>
          )}
        </div>
      </div>
      <div className="masthead__hero">
        <h1 className="masthead__title">Afterhours exit window</h1>
        <p className="masthead__lede">
          A read-only view of the reference exit desk on Stellar testnet: LP cash buys tokenized-fund shares at the published NAV, at any hour,
          while the fund&apos;s issuer authorizes the desk.
        </p>
      </div>
    </header>
  );
}
