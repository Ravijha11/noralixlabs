import type { Metadata } from "next";

import { ButtonLink, TextLink } from "@/components/site/buttons";
import { PageIntro, Panel, Split, SiteFrame } from "@/components/site/frame";
import { pageMetadata } from "@/lib/seo";

// Shown after a quote request is sent. Not in the sitemap and not indexed: it has no use from a search result.
export const metadata: Metadata = pageMetadata({
  title: "Request Received",
  description: "Your quote request has reached Noralix Labs. What happens next.",
  path: "/rfq/sent",
  noindex: true,
});

export default function RfqSentPage() {
  return (
    <SiteFrame>
      <PageIntro
        title="Thank you. We have received your request."
        crumbName="Request received"
        crumbs={[{ href: "/rfq", label: "Request a quote" }]}
        path="/rfq/sent"
        lead="Your answers have been deleted from this device. You do not need to send the form again."
      />

      <Panel tone="navy" aria-labelledby="next-title">
        <Split heading="What happens next" headingId="next-title">
          <ol className="d-steps d-steps-named">
            <li>
              <span aria-hidden="true">1</span>
              <div>
                <strong>We read your request</strong>
                The dosage form, the stage, the markets and your description.
              </div>
            </li>
            <li>
              <span aria-hidden="true">2</span>
              <div>
                <strong>We reply by email</strong>
                To the work email you gave, with a proposed scope or with questions.
              </div>
            </li>
            <li>
              <span aria-hidden="true">3</span>
              <div>
                <strong>You receive a written proposal</strong>
                Scope and deliverables, timeline and key milestones.
              </div>
            </li>
          </ol>
        </Split>
      </Panel>

      <Panel tone="ice" aria-labelledby="meanwhile-title">
        <Split heading="While you wait" headingId="meanwhile-title">
          <p>You do not need to prepare files yet. Once we have replied, we agree how you send specifications or existing data.</p>
          <div className="d-actions">
            <ButtonLink href="/how-we-work" arrow>
              See how a project runs
            </ButtonLink>
            <TextLink href="/sample-documents">Sample documents</TextLink>
          </div>
        </Split>
      </Panel>
    </SiteFrame>
  );
}
