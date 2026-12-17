import type { Metadata } from "next";

import { ContactForm } from "@/components/site/forms/EnquiryForms";
import { PageIntro, Panel, RowList, SiteFrame } from "@/components/site/frame";
import { contactActions, site } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact Us",
  description:
    "Contact Noralix Labs about formulation, analytical, stability or dossier work. Share your dosage form, stage and target market and we will reply by email.",
  path: "/contact",
  ogHeadline: "Contact Noralix Labs",
});

/* Phone, WhatsApp, email and address appear only when the owner has supplied them (docs/redesign/OWNER_INPUTS.md, section 1). */
export default function ContactPage() {
  const contact = contactActions();
  return (
    <SiteFrame>
      <PageIntro
        title="Contact our pharmaceutical development team"
        crumbName="Contact"
        path="/contact"
        lead="Ask a question about formulation, analytical, stability or dossier work. For a scoped proposal, the quote form asks for a little more."
      />

      <div className="d-form-layout">
        <Panel aria-labelledby="contact-form-title" className="d-form-panel">
          <h2 id="contact-form-title" className="d-h3">
            Send a message
          </h2>
          <ContactForm />
        </Panel>

        <Panel tone="ice" aria-labelledby="contact-side-title" className="d-form-side">
          <h2 id="contact-side-title" className="d-h3">
            Other ways to start
          </h2>
          {contact.length > 0 ? (
            <ul className="d-contact-list">
              {contact.map((action) => (
                <li key={action.kind}>
                  <span>{action.label}</span>
                  <a href={action.href}>{action.text}</a>
                </li>
              ))}
            </ul>
          ) : null}
          {site.address ? (
            <address>
              {site.address.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </address>
          ) : null}
          <RowList
            rows={[
              { href: "/rfq", title: "Request a quote", text: "Tell us the dosage form, the stage and your markets. We send a written proposal." },
              { href: "/how-we-work", title: "How we work", text: "The five steps of a project, and what to prepare." },
              { href: "/services", title: "Services", text: "What each service covers and what you receive." },
            ]}
          />
        </Panel>
      </div>
    </SiteFrame>
  );
}
