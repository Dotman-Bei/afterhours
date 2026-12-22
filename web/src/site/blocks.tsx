import type { ReactNode } from "react";
import type { Tone } from "../ui/Cell";
import "../ui/cell.css";
import "./blocks.css";

/**
 * The page system both routes share, built to docs/design/frontend-reference.md: the header bar, full-bleed
 * sections, split cells with imagery, ruled tiles, labels and pill links. These blocks hold structure only;
 * every word they show is passed in.
 */

export interface NavLink {
  label: string;
  href: string;
}

const isExternal = (href: string): boolean => /^https?:\/\//.test(href);

/** A link: another site opens in a new tab (spec section 8.1, user flows); a route or an anchor stays in this one. */
export function TextLink({ href, className, children }: { href: string; className?: string | undefined; children: ReactNode }) {
  return isExternal(href) ? (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ) : (
    <a className={className} href={href}>
      {children}
    </a>
  );
}

/** The reference's pill as a link: `outline` (1 px currentColor) or `solid` (filled with the band's text colour). */
export function PillLink({ href, variant = "outline", children }: { href: string; variant?: "outline" | "solid"; children: ReactNode }) {
  return (
    <TextLink href={href} className={`pill pill--link pill--${variant}`}>
      {children}
    </TextLink>
  );
}

/** The product's own mark: a disc half under a horizon line. Original; no third-party mark. */
function Mark() {
  return (
    <svg className="site-header__glyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M 2.75 12 A 9.25 9.25 0 0 0 21.25 12 Z" fill="currentColor" />
    </svg>
  );
}

/** The header bar over a dark hero: the wordmark (a link home), section links, then the actions on the right. */
export function SiteHeader({ home, nav = [], children }: { home: string; nav?: readonly NavLink[]; children?: ReactNode }) {
  return (
    <header className="site-header">
      <a className="site-header__mark" href={home}>
        <Mark />
        <span className="site-header__name">Afterhours</span>
      </a>
      {nav.length === 0 ? null : (
        <nav className="site-header__nav" aria-label="Sections">
          {nav.map((link) => (
            <a key={link.href} className="site-header__link" href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
      )}
      <div className="site-header__actions">{children}</div>
    </header>
  );
}

/** A dark hero: the picture fills the band behind the header and the centred headline. */
export function Hero({ art, header, children, compact = false }: { art: ReactNode; header: ReactNode; children: ReactNode; compact?: boolean }) {
  return (
    <div className={compact ? "hero hero--compact band band--black" : "hero band band--black"}>
      <div className="hero__art">{art}</div>
      {header}
      <div className="hero__content">{children}</div>
    </div>
  );
}

/** A full-bleed section; `id` is its in-page anchor and its `data-section`. */
export function Section({ id, tone, label, children }: { id: string; tone: Tone; label: string; children: ReactNode }) {
  return (
    <section className={`band band--${tone} section`} id={id} aria-label={label} data-section={id}>
      {children}
    </section>
  );
}

/** The small uppercase label above a title, in the band's bronze. */
export function Label({ children }: { children: ReactNode }) {
  return <p className="label">{children}</p>;
}

/** The split cell: text half (label, title, body) and an image half that fills its frame. On mobile the image sits on top. */
export function Split({ label, title, art, children }: { label?: string | undefined; title: string; art: ReactNode; children?: ReactNode }) {
  return (
    <div className="split">
      <div className="split__text">
        {label === undefined ? null : <Label>{label}</Label>}
        <h2 className="split__title">{title}</h2>
        {children}
      </div>
      <div className="split__art">{art}</div>
    </div>
  );
}

/** The full-width text cell: a 30 px title over a quiet paragraph. */
export function TextBlock({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="text-block">
      <h2 className="text-block__title">{title}</h2>
      {children}
    </div>
  );
}

/** A ruled grid of tiles: 1 px hairlines between them, 2 or 3 columns from 900 px. A short last row widens to fill it. */
export function Tiles({ columns, children }: { columns: 2 | 3; children: ReactNode }) {
  return <div className={`tiles tiles--${columns}`}>{children}</div>;
}

/** A tile with a bronze kicker (a contract call, as code) over a 24 px title and its body. */
export function StepTile({ kicker, title, children }: { kicker?: string | undefined; title: string; children: ReactNode }) {
  return (
    <article className="tile tile--step">
      {kicker === undefined ? null : <code className="tile__kicker">{kicker}</code>}
      <h3 className="tile__title">{title}</h3>
      <div className="tile__body">{children}</div>
    </article>
  );
}

/** The ticker tile: a round glyph, a name and a quiet code beside it, then an optional body. */
export function TickerTile({ glyph, name, ticker, children }: { glyph: ReactNode; name: string; ticker?: string | undefined; children?: ReactNode }) {
  return (
    <article className="tile tile--ticker">
      <p className="ticker">
        <span className="ticker__glyph" aria-hidden="true">
          {glyph}
        </span>
        <span className="ticker__name">{name}</span>
        {ticker === undefined ? null : <code className="ticker__code">{ticker}</code>}
      </p>
      {children === undefined ? null : <div className="tile__body">{children}</div>}
    </article>
  );
}

/** The editorial tile: a label pair, a 30 px headline, a note and a "→" link at the foot. */
export function EditorialTile({
  source,
  category,
  title,
  children,
  link,
}: {
  source?: string | undefined;
  category?: string | undefined;
  title: string;
  children?: ReactNode;
  link?: NavLink | undefined;
}) {
  return (
    <article className="tile tile--editorial">
      <header className="tile__head">
        <span className="tile__source">{source}</span>
        <span className="tile__category">{category}</span>
      </header>
      <h3 className="tile__headline">{title}</h3>
      {children === undefined ? null : <div className="tile__body">{children}</div>}
      {link === undefined ? null : (
        <TextLink href={link.href} className="tile__more">
          {link.label} <span aria-hidden="true">→</span>
        </TextLink>
      )}
    </article>
  );
}

/** The oversized ghost wordmark the footer is set over. */
export function Ghost() {
  return (
    <p className="ghost" aria-hidden="true">
      Afterhours
    </p>
  );
}
