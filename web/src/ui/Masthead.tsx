import { HeroArt } from "../art/Art";
import { RUN_ANCHOR, routeHref } from "../routes";
import { APP_LEDE, RUN_TITLE } from "../run/copy";
import { Hero, SiteHeader } from "../site/blocks";
import { PillButton } from "./Cell";
import "./masthead.css";

/**
 * The exit window's header and hero, in the landing's system: the wordmark and "Home" link back to `/`,
 * the Testnet tag and the Refresh pill. Without `onRefresh` (nothing to refresh) the button is hidden.
 * `runLink` adds the header anchor to the "Run the story" panel (`#run`), on the page that has it.
 */
export function Masthead({
  onRefresh,
  refreshing = false,
  runLink = false,
}: {
  onRefresh?: (() => void) | undefined;
  refreshing?: boolean;
  runLink?: boolean;
}) {
  const home = routeHref("landing");
  const nav = runLink ? [{ label: "Home", href: home }, { label: RUN_TITLE, href: `#${RUN_ANCHOR}` }] : [{ label: "Home", href: home }];
  return (
    <div className="masthead">
      <Hero
        compact
        art={<HeroArt />}
        header={
          <SiteHeader home={home} nav={nav}>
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
        <p className="hero__lede">{APP_LEDE}</p>
      </Hero>
    </div>
  );
}
