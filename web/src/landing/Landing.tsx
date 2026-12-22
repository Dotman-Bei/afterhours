import { HeroArt } from "../art/Art";
import { routeHref } from "../routes";
import { Hero, PillLink, SiteHeader } from "../site/blocks";
import { bundledLandingContent, type LandingContent, MOCKS_LINE } from "./content";
import { Closing, LandingFooter, Neighbours, Proof, Scope } from "./sections/Lower";
import { Audiences, Control, HowItWorks, LandingHero, Problem } from "./sections/Top";

/**
 * The landing page at `/` (spec section 8.2), built to docs/design/frontend-reference.md. It renders
 * `bundledLandingContent()` (or the `content` given) and adds no claims of its own: all words, numbers
 * and links come from `landing/content.ts`. It is static: nothing here is read from the network.
 */
export function Landing({ content = bundledLandingContent() }: { content?: LandingContent | undefined }) {
  if (content === undefined) return <NoEvidence />;
  return (
    <>
      <LandingHero content={content} />
      <main>
        <Problem content={content} />
        <HowItWorks content={content} />
        <Audiences content={content} />
        <Control content={content} />
        <Proof content={content} />
        <Scope content={content} />
        <Neighbours content={content} />
        <Closing content={content} />
      </main>
      <LandingFooter content={content} />
    </>
  );
}

/** Before the first recorded reference run there is no evidence to show, so the page claims nothing but the mocks line. */
function NoEvidence() {
  return (
    <Hero art={<HeroArt />} header={<SiteHeader home={routeHref("landing")} />}>
      <h1 className="hero__title">Afterhours</h1>
      <p className="hero__small">{MOCKS_LINE}</p>
      <PillLink href={routeHref("app")} variant="solid">
        Launch app
      </PillLink>
    </Hero>
  );
}
