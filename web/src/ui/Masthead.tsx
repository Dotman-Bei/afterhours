import { HeroArt } from "../art/Art";
import { routeHref } from "../routes";
import { Hero, SiteHeader } from "../site/blocks";
import { PillButton } from "./Cell";
import "./masthead.css";

/**
 * The exit window's header and hero, in the landing's system: the wordmark and "Home" link back to `/`,
 * the Testnet tag and the Refresh pill. Without `onRefresh` (nothing to refresh) the button is hidden.
 */
export function Masthead({ onRefresh, refreshing = false }: { onRefresh?: (() => void) | undefined; refreshing?: boolean }) {
  const home = routeHref("landing");
  return (
    <div className="masthead">
      <Hero
        compact
        art={<HeroArt />}
        header={
          <SiteHeader home={home} nav={[{ label: "Home", href: home }]}>
            <span className="masthead__net">Testnet</span>
            {onRefresh === undefined ? null : (
              <PillButton onClick={onRefresh} disabled={refreshing}>
                {refreshing ? "Refreshing…" : "Refresh"}
              </PillButton>
            )}
          </SiteHeader>
        }
      >
        <h1 className="hero__title">Afterhours exit window</h1>
        <p className="hero__lede">
          A read-only view of the reference exit desk on Stellar testnet: LP cash buys tokenized-fund shares at the published NAV, at any hour,
          while the fund&apos;s issuer authorizes the desk.
        </p>
      </Hero>
    </div>
  );
}
