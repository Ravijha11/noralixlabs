import Link from "next/link";

import { contactActions, dosageFormLinks, moreLinks, pageLinks, quoteLink, serviceLinks, site, type NavLink } from "@/content/site";

function LinkList({ title, links }: { title: string; links: NavLink[] }) {
  return (
    <div>
      <h2>{title}</h2>
      <ul>
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href}>{link.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Site footer: navy ground, every main link, the legal name, and the address, phone and email once they are supplied.
 * A fact with no approved value is left out (see src/content/site.ts).
 */
export function SiteFooter() {
  const actions = contactActions();
  const year = new Date().getFullYear();

  return (
    <footer id="site-footer" className="d-panel d-footer">
      <div className="d-footer-links">
        <div className="d-footer-company">
          <p className="d-footer-name">{site.legalName}</p>
          <p>Pharmaceutical product development. India.</p>
          {site.address ? (
            <address>
              {site.address.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </address>
          ) : null}
          {actions.length > 0 ? (
            <ul>
              {actions.map((action) => (
                <li key={action.kind}>
                  <a href={action.href}>{action.text}</a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <nav className="d-footer-nav" aria-label="Footer">
          <LinkList title="Services" links={[...serviceLinks, { href: "/services", label: "All services" }]} />
          <LinkList title="Dosage forms" links={[...dosageFormLinks, { href: "/dosage-forms", label: "All dosage forms" }]} />
          <LinkList title="Company" links={[...moreLinks, ...pageLinks, quoteLink, { href: "/privacy", label: "Privacy" }]} />
        </nav>
      </div>

      <p className="d-footer-legal">
        © {year} {site.legalName}
        {site.cin ? <>. CIN {site.cin}</> : null}
      </p>
    </footer>
  );
}
