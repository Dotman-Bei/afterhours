import { routeHref } from "../routes";

/** Placeholder for `/` until the landing UI plan (Step 1.5) renders `landing/content.ts` here. */
export function Landing() {
  return (
    <main>
      <h1>Afterhours</h1>
      <p>Testnet demo. Every fund, issuer, transfer agent, NAV publisher and dollar here is a labelled mock. Not audited.</p>
      <a href={routeHref("app")}>Launch app</a>
    </main>
  );
}
