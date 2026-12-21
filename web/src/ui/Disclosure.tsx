import { Cell } from "./Cell";
import "./disclosure.css";

/** The spec's mocks disclosure, verbatim (spec section 8). */
export const MOCKS_DISCLOSURE = "Every fund, issuer and dollar here is a labelled testnet mock. Not audited.";

/** The charcoal footer: the static mocks disclosure over the ghost wordmark. */
export function Disclosure() {
  return (
    <footer className="disclosure band band--ink">
      <Cell panel="disclosure" name="Mocks disclosure" source="static">
        <p className="disclosure__text">{MOCKS_DISCLOSURE}</p>
        <p className="disclosure__legal">
          Read-only: this page holds no wallet and sends no transactions. Each panel says whether it shows live testnet data or the recorded
          reference run.
        </p>
      </Cell>
      <p className="disclosure__ghost" aria-hidden="true">
        Afterhours
      </p>
    </footer>
  );
}
