import type { Metadata } from "next";

import { ButtonLink, TextLink } from "@/components/site/buttons";
import { PageIntro, Panel, Split, SiteFrame } from "@/components/site/frame";
import { pageMetadata } from "@/lib/seo";

// Shown after the contact form is sent without JavaScript. Not in the sitemap and not indexed.
export const metadata: Metadata = pageMetadata({
  title: "Message Received",
  description: "Your message has reached Noralix Labs.",
  path: "/contact/sent",
  noindex: true,
});

export default function ContactSentPage() {
  return (
    <SiteFrame>
      <PageIntro
        title="Thank you. We have received your message."
        crumbName="Message received"
        crumbs={[{ href: "/contact", label: "Contact" }]}
        path="/contact/sent"
        lead="We will reply to the email address you gave. You do not need to send the form again."
      />
      <Panel tone="ice" aria-labelledby="meanwhile-title">
        <Split heading="While you wait" headingId="meanwhile-title">
          <p>If you already know the dosage form, the stage and the markets, a quote request gives us what we need to propose a scope.</p>
          <div className="d-actions">
            <ButtonLink href="/rfq" arrow>
              Request a quote
            </ButtonLink>
            <TextLink href="/how-we-work">See how a project runs</TextLink>
          </div>
        </Split>
      </Panel>
    </SiteFrame>
  );
}
