import type { Metadata } from "next";

import { QuoteSteps } from "@/components/site/forms/QuoteSteps";
import { PageIntro, Panel, RuleList, SiteFrame } from "@/components/site/frame";
import { TextLink } from "@/components/site/buttons";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Request a Quote for Pharma Development",
  description:
    "Send an RFQ with your dosage form, development stage, timelines and target markets. Noralix Labs will reply with a proposed scope and next steps.",
  path: "/rfq",
  ogHeadline: "Request a quote from Noralix Labs",
});

export default function RfqPage() {
  return (
    <SiteFrame>
      <PageIntro
        title="Request a quote (RFQ)"
        crumbName="Request a quote"
        path="/rfq"
        lead="Three short steps: your product, what you need, and how to reach you. Share the minimum needed to scope your work. You can keep confidential details high-level at first."
      />

      <div className="d-form-layout">
        <Panel aria-labelledby="rfq-form-title" className="d-form-panel">
          <h2 id="rfq-form-title" className="sr-only">
            Your request
          </h2>
          <QuoteSteps />
        </Panel>

        <Panel tone="ice" aria-labelledby="rfq-side-title" className="d-form-side">
          <h2 id="rfq-side-title" className="d-h3">
            What the proposal covers
          </h2>
          <RuleList
            items={[
              "Scope and deliverables",
              "Timeline and key milestones",
              "Documentation needed for CTD Module 3",
              "Risk areas: stability, compatibility and method strategy",
            ]}
          />
          <p className="d-small">Do not attach files yet. Once we have replied, we agree how you send specifications or existing data.</p>
          <TextLink href="/how-we-work">How we work</TextLink>
        </Panel>
      </div>
    </SiteFrame>
  );
}
