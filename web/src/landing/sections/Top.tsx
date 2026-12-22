import { BellArt, HeroArt, PlatesArt } from "../../art/Art";
import { CallsDiagram } from "../../art/CallsDiagram";
import { routeHref } from "../../routes";
import { Hero, Label, type NavLink, PillLink, Section, SiteHeader, Split, StepTile, TextBlock, TextLink, TickerTile, Tiles } from "../../site/blocks";
import type { LandingContent } from "../content";
import "./top.css";

/**
 * The landing's upper half (spec section 8.2): hero, the problem, how it works, who it is for, and control.
 * Every word comes from `LandingContent`; the UI adds only section structure: the section labels (the spec's
 * section names), the header's anchor labels and decorative imagery.
 */

type Props = { content: LandingContent };

/** The header's in-page anchors (navigation labels, spec section 8.2 content rule 6). */
export const LANDING_NAV: readonly NavLink[] = [
  { label: "How it works", href: "#how" },
  { label: "Who it is for", href: "#audiences" },
  { label: "Control", href: "#control" },
  { label: "Proof", href: "#proof" },
  { label: "Scope", href: "#scope" },
];

/** A small round metal glyph for a ticker tile; `turn` sets where its lit half faces. Decorative. */
export function Glyph({ turn }: { turn: number }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <circle cx="16" cy="16" r="15.5" fill="currentColor" opacity="0.12" />
      <circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M 5 16 A 11 11 0 0 0 27 16 Z" fill="currentColor" transform={`rotate(${turn} 16 16)`} />
    </svg>
  );
}

export function LandingHero({ content }: Props) {
  const { hero } = content;
  return (
    <section className="landing-hero" data-section="hero" aria-label="Afterhours">
      <Hero
        art={<HeroArt />}
        header={
          <SiteHeader home={routeHref("landing")} nav={LANDING_NAV}>
            <PillLink href={hero.source.href}>{hero.source.label}</PillLink>
            <PillLink href={hero.launch.href} variant="solid">
              {hero.launch.label}
            </PillLink>
          </SiteHeader>
        }
      >
        <Label>{hero.eyebrow}</Label>
        <h1 className="hero__title">{hero.promise}</h1>
        <p className="hero__lede">{hero.summary}</p>
        <div className="hero__actions">
          <PillLink href={hero.run.href} variant="solid">
            {hero.run.label}
          </PillLink>
        </div>
      </Hero>
    </section>
  );
}

export function Problem({ content }: Props) {
  const { problem } = content;
  return (
    <Section id="problem" tone="white" label="The problem">
      <Split label="The problem" title={problem.title} art={<PlatesArt />}>
        <p>{problem.body}</p>
      </Split>
      <Tiles columns={2}>
        <TickerTile glyph={<Glyph turn={180} />} name={problem.window} />
        <TickerTile glyph={<Glyph turn={0} />} name={problem.desk} />
      </Tiles>
    </Section>
  );
}

export function HowItWorks({ content }: Props) {
  const { how } = content;
  return (
    <Section id="how" tone="black" label={how.title}>
      <Split title={how.title} art={<CallsDiagram steps={how.steps} />}>
        <p>{how.intro}</p>
      </Split>
      <Tiles columns={3}>
        {how.steps.map((step) => (
          <StepTile key={step.call} kicker={step.call} title={step.title}>
            <p>{step.body}</p>
            <p>
              <TextLink href={step.link.href} className="link">
                {step.link.label}
              </TextLink>
            </p>
          </StepTile>
        ))}
      </Tiles>
    </Section>
  );
}

const TURNS = [0, 90, 180, 270];

export function Audiences({ content }: Props) {
  const { audiences } = content;
  return (
    <Section id="audiences" tone="black" label={audiences.title}>
      <TextBlock title={audiences.title} />
      <Tiles columns={2}>
        {audiences.items.map((item, index) => (
          <TickerTile key={item.who} glyph={<Glyph turn={TURNS[index % TURNS.length] ?? 0} />} name={item.who} ticker={item.call}>
            <p>{item.body}</p>
          </TickerTile>
        ))}
      </Tiles>
    </Section>
  );
}

export function Control({ content }: Props) {
  const { control } = content;
  return (
    <Section id="control" tone="white" label={control.title}>
      <Split label="Trust and control" title={control.title} art={<BellArt />}>
        <p>{control.intro}</p>
      </Split>
      <Tiles columns={2}>
        {control.items.map((item) => (
          <StepTile key={item.title} title={item.title}>
            <p>{item.body}</p>
            {item.link === undefined ? null : (
              <p>
                <TextLink href={item.link.href} className="link">
                  {item.link.label}
                </TextLink>
              </p>
            )}
          </StepTile>
        ))}
      </Tiles>
    </Section>
  );
}
