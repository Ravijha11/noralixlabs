import type { Metadata } from "next";

import { RfqForm } from "@/components/site/forms/rfq-form";
import { Container } from "@/components/site/container";
import { PageHeader, PageSection, PageShell } from "@/components/site/page-shell";
import { JsonLd } from "@/components/seo/StructuredData";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Request a Quote for Pharma Development",
  description:
    "Send an RFQ with your dosage form, development stage, timelines and target markets. Noralix Labs will reply with a proposed scope and next steps.",
  path: "/rfq",
  ogHeadline: "Request a quote from Noralix Labs",
});

export default function RfqPage() {
  return (
    <PageShell>
      <JsonLd data={breadcrumbJsonLd([{ name: "Request a quote", path: "/rfq" }])} />
      <PageHeader
        title="Request a Quote (RFQ)"
        description="Share the minimum details needed to scope your workstream. You can keep confidential details high-level at first."
      />
      <PageSection>
        <Container className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border bg-card p-6 shadow-sm lg:col-span-2">
            <RfqForm />
          </div>
          <div className="rounded-2xl border bg-muted/20 p-6">
            <h2 className="text-sm font-medium">We’ll help you define</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>Scope & deliverables</li>
              <li>Timeline and key milestones</li>
              <li>Documentation needed for CTD Module 3</li>
              <li>Risk areas (stability, compatibility, method strategy)</li>
            </ul>
            <h2 className="mt-6 text-sm font-medium">Attachments</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Optional. If your form provider supports file uploads, you can add
              specs or existing data. Otherwise, we can share a secure method
              after initial contact.
            </p>
          </div>
        </Container>
      </PageSection>
    </PageShell>
  );
}

