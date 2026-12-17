import Link from "next/link";

import { JsonLd } from "@/components/seo/StructuredData";
import { limits } from "@/content/limits";
import { processSteps } from "@/content/services";
import { breadcrumbJsonLd } from "@/lib/seo";

import { ButtonLink, TextLink } from "./buttons";
import { PhoneBar } from "./PhoneBar";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/*
 * Page layouts for the redesign (layout D): a sky ground, with the content in rounded colour panels.
 * Rules are in docs/redesign/DESIGN.md, section 8.
 */

/**
 * The whole page: header, main content, footer.
 * `joined` joins the header to the first panel so they read as one white block (used on the homepage).
 */
export function SiteFrame({ joined = false, children }: { joined?: boolean; children: React.ReactNode }) {
  return (
    <div className="style-d" data-joined={joined ? "true" : undefined}>
      <SiteHeader />
      <main id="main-content" className="d-main">
        {children}
      </main>
      <SiteFooter />
      <PhoneBar />
    </div>
  );
}

export type PanelTone = "white" | "ice" | "lime" | "navy";

/** One coloured block. One colour per panel; neighbours should differ in colour or in layout. */
export function Panel({
  tone = "white",
  className = "",
  children,
  ...rest
}: { tone?: PanelTone; className?: string; children: React.ReactNode } & Omit<React.HTMLAttributes<HTMLElement>, "className">) {
  return (
    <section className={`d-panel d-tone-${tone} ${className}`} {...rest}>
      {children}
    </section>
  );
}

export type Crumb = { href: string; label: string };

/**
 * The first panel of an inner page: where you are, the page title, one supporting sentence, and at most two actions.
 * With `path` it also writes the BreadcrumbList data that search engines read (Home, the crumbs, this page).
 */
export function PageIntro({
  title,
  lead,
  crumbs = [],
  path,
  crumbName,
  actions,
  tone = "white",
  children,
}: {
  title: string;
  lead?: string;
  /** The pages above this one, without Home. */
  crumbs?: Crumb[];
  /** This page's address, for the breadcrumb data. */
  path?: string;
  /** A short name for this page in the breadcrumb, when the title is long. */
  crumbName?: string;
  actions?: React.ReactNode;
  tone?: PanelTone;
  /** Extra content under the lead, such as dates. */
  children?: React.ReactNode;
}) {
  const current = crumbName ?? title;
  return (
    <Panel tone={tone} className="d-intro" aria-labelledby="page-title">
      {path ? <JsonLd data={breadcrumbJsonLd([...crumbs.map((crumb) => ({ name: crumb.label, path: crumb.href })), { name: current, path }])} /> : null}
      {crumbs.length > 0 ? (
        <nav aria-label="Breadcrumb" className="d-crumbs">
          <ol>
            <li>
              <Link href="/">Home</Link>
            </li>
            {crumbs.map((crumb) => (
              <li key={crumb.href}>
                <Link href={crumb.href}>{crumb.label}</Link>
              </li>
            ))}
            <li aria-current="page">{current}</li>
          </ol>
        </nav>
      ) : null}
      <h1 id="page-title" className="d-h1">
        {title}
      </h1>
      {lead || actions || children ? (
        <div className="d-intro-side">
          {lead ? <p className="d-lead">{lead}</p> : null}
          {children}
          {actions ? <div className="d-actions">{actions}</div> : null}
        </div>
      ) : null}
    </Panel>
  );
}

/** Two uneven columns: a heading on the narrow side, the content on the wide side. One column on phones. */
export function Split({ heading, children, headingId }: { heading: React.ReactNode; children: React.ReactNode; headingId?: string }) {
  return (
    <div className="d-split">
      <h2 id={headingId} className="d-h2">
        {heading}
      </h2>
      <div className="d-split-body">{children}</div>
    </div>
  );
}

/** A table with thin rules and no fills. The first column is the row heading. */
export function SpecTable({ caption, head, rows }: { caption: string; head: [string, string]; rows: [React.ReactNode, React.ReactNode][] }) {
  return (
    <table className="d-table">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">{head[0]}</th>
          <th scope="col">{head[1]}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={index}>
            <th scope="row">{row[0]}</th>
            <td>{row[1]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Long reading text (guides, privacy): one column, at most 70 characters a line. */
export function Prose({ children }: { children: React.ReactNode }) {
  return <div className="d-prose">{children}</div>;
}

/** A list with a thin rule above each line. Use it for deliverables, limits and things to prepare. */
export function RuleList({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="d-list">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

export type Row = { href: string; title: string; text?: string; meta?: string };

/** Links to other pages, one per line: the title, one sentence, and an optional short note. */
export function RowList({ rows, headingLevel = "h3" }: { rows: Row[]; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <ul className="d-rows">
      {rows.map((row) => (
        <li key={row.href}>
          <Heading>
            <Link href={row.href}>{row.title}</Link>
          </Heading>
          {row.text ? <p>{row.text}</p> : null}
          {row.meta ? <p className="d-rows-meta">{row.meta}</p> : null}
        </li>
      ))}
    </ul>
  );
}

/** What we do not do, with the same words on every page that shows it. */
export function LimitsList() {
  return (
    <ul className="d-limits-list">
      {limits.map((limit) => (
        <li key={limit.title}>
          <strong>{limit.title}</strong>
          <span>{limit.text}</span>
        </li>
      ))}
    </ul>
  );
}

/** Questions and answers, all visible. */
export function Faqs({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="d-faq">
      {items.map((item) => (
        <div key={item.q}>
          <h3>{item.q}</h3>
          <p>{item.a}</p>
        </div>
      ))}
    </div>
  );
}

/**
 * The last panel of a page: the next step. One key action, and a second, quieter one.
 * `steps` adds the five steps of a project.
 */
export function NextStep({
  title = "Tell us where your product is today",
  text = "You share the product, the development stage and your target markets. We send a written proposal: scope, deliverables, and what we need from you.",
  quoteHref = "/rfq",
  steps = false,
}: {
  title?: string;
  text?: string;
  quoteHref?: string;
  steps?: boolean;
}) {
  return (
    <section className="d-panel d-close" aria-labelledby="next-step-title">
      <h2 id="next-step-title" className="d-h1">
        {title}
      </h2>
      <div className="d-close-side">
        {steps ? (
          <ol className="d-steps">
            {processSteps.map((step, index) => (
              <li key={step}>
                <span aria-hidden="true">{index + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        ) : (
          <p>{text}</p>
        )}
        <div className="d-actions">
          <ButtonLink href={quoteHref} tone="lime" arrow>
            Request a quote
          </ButtonLink>
          <TextLink href="/contact">Ask a question</TextLink>
        </div>
      </div>
    </section>
  );
}
