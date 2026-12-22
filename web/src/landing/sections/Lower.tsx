import type { ReactNode } from "react";
import { EditorialTile, Ghost, Label, PillLink, Section, StepTile, TextBlock, TextLink, Tiles } from "../../site/blocks";
import type { LandingContent } from "../content";
import "./lower.css";

/**
 * The landing's lower half (spec section 8.2): the proof, honest scope and LP risks, the neighbours, the
 * closing call to action and the footer. Every word comes from `LandingContent`.
 */

type Props = { content: LandingContent };

/** The paper heading cell: an optional bronze label, a 40 px title, a paragraph and a row of pills. */
function Lead({ label, title, children, pills }: { label?: string; title: string; children: ReactNode; pills: ReactNode }) {
  return (
    <div className="lead">
      {label === undefined ? null : <Label>{label}</Label>}
      <h2 className="lead__title">{title}</h2>
      <div className="lead__body">{children}</div>
      <div className="lead__pills">{pills}</div>
    </div>
  );
}

export function Proof({ content }: Props) {
  const { proof } = content;
  return (
    <Section id="proof" tone="paper" label={proof.title}>
      <Lead
        label={proof.label}
        title={proof.title}
        pills={proof.links.map((link) => (
          <PillLink key={link.href} href={link.href}>
            {link.label}
          </PillLink>
        ))}
      >
        <p>{proof.intro}</p>
      </Lead>
      <Tiles columns={3}>
        {proof.figures.map((figure) => (
          <EditorialTile key={figure.label} source={figure.label} category={figure.unit} title={figure.value} link={figure.link}>
            <p>{figure.note}</p>
            {figure.detail === undefined ? null : <p className="tile__detail">{figure.detail}</p>}
          </EditorialTile>
        ))}
        {proof.circle === undefined ? null : (
          <EditorialTile title={proof.circle.title}>
            <p>{proof.circle.body}</p>
            <ul className="link-list">
              {proof.circle.links.map((link) => (
                <li key={link.href}>
                  <TextLink href={link.href} className="link">
                    {link.label}
                  </TextLink>
                </li>
              ))}
            </ul>
          </EditorialTile>
        )}
      </Tiles>
    </Section>
  );
}

export function Scope({ content }: Props) {
  const { scope } = content;
  return (
    <>
      <Section id="scope" tone="white" label={scope.title}>
        <TextBlock title={scope.title}>
          <ul className="rows">
            {scope.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </TextBlock>
      </Section>
      <Section id="risks" tone="black" label={scope.risksTitle}>
        <TextBlock title={scope.risksTitle} />
        <Tiles columns={3}>
          {scope.risks.map((risk) => (
            <StepTile key={risk.title} title={risk.title}>
              <p>{risk.body}</p>
            </StepTile>
          ))}
        </Tiles>
      </Section>
    </>
  );
}

export function Neighbours({ content }: Props) {
  const { neighbours } = content;
  return (
    <Section id="neighbours" tone="white" label={neighbours.title}>
      <TextBlock title={neighbours.title}>
        <p>{neighbours.intro}</p>
      </TextBlock>
      <Tiles columns={2}>
        {neighbours.items.map((item) => (
          <StepTile key={item.title} title={item.title}>
            <p>{item.body}</p>
          </StepTile>
        ))}
      </Tiles>
      <p className="position">{neighbours.position}</p>
    </Section>
  );
}

export function Closing({ content }: Props) {
  const { closing } = content;
  return (
    <Section id="closing" tone="paper" label={closing.title}>
      <Lead
        title={closing.title}
        pills={
          <>
            <PillLink href={closing.launch.href} variant="solid">
              {closing.launch.label}
            </PillLink>
            <PillLink href={closing.run.href}>{closing.run.label}</PillLink>
            <PillLink href={closing.source.href}>{closing.source.label}</PillLink>
          </>
        }
      >
        <p>{closing.line}</p>
      </Lead>
    </Section>
  );
}

export function LandingFooter({ content }: Props) {
  const { footer } = content;
  return (
    <footer className="site-footer band band--ink" data-section="footer">
      <div className="site-footer__top">
        <nav className="site-footer__links" aria-label="Links">
          <Label>Afterhours</Label>
          <ul>
            {footer.links.map((link) => (
              <li key={link.href}>
                <TextLink href={link.href}>{link.label}</TextLink>
              </li>
            ))}
          </ul>
        </nav>
        <p className="site-footer__statement">{footer.mocks}</p>
      </div>
      <p className="site-footer__legal">License: {footer.license}</p>
      <Ghost />
    </footer>
  );
}
