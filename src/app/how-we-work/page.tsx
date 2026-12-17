import type { Metadata } from "next";

import { ButtonLink, TextLink } from "@/components/site/buttons";
import { LimitsList, NextStep, PageIntro, Panel, RowList, SiteFrame, SpecTable, Split } from "@/components/site/frame";
import { processSteps, servicePagePath } from "@/content/services";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "How a Development Project Runs",
  description:
    "How a project with Noralix Labs runs: confidentiality agreement, written proposal, agreed protocol, recorded data, and the documents you receive at the end.",
  path: "/how-we-work",
});

/* The five steps are the approved text in src/content/services.ts. The names are added here. */
const STEP_NAMES = ["Confidentiality", "Your brief", "Proposal", "The work", "Handover"];

/* What to prepare repeats the answers already published on the service pages. */
const PREPARE: [string, string][] = [
  ["For any project", "The product, the development stage, your target markets and the data you already have."],
  [
    "For formulation development",
    "The API and its source (with CoA and any DMF information you have), the reference product for a generic, the intended batch size and any development data you already hold.",
  ],
  ["For analytical methods", "The product, its specification and any methods you already use."],
  ["For a stability study", "The batches and packs to be studied, your target markets and the methods to be used."],
  [
    "For a dossier",
    "The development report, batch manufacturing records, specifications, analytical method validation reports, stability data, API information (DMF, CEP or open part) and excipient and packaging specifications. Tell us the target authority and the submission format at the start.",
  ],
];

/*
 * Left out until the owner and counsel confirm it: who owns the dossier and the development data
 * (claims register G13; docs/redesign/OWNER_INPUTS.md, item 2.7). No sentence about ownership is shown.
 */
export default function HowWeWorkPage() {
  return (
    <SiteFrame>
      <PageIntro
        title="How we work"
        path="/how-we-work"
        lead="Five steps, from your first message to the documents you receive. The scope, the deliverables and what we need from you are agreed in writing before any work starts."
        actions={
          <>
            <ButtonLink href="/rfq" arrow>
              Request a quote
            </ButtonLink>
            <TextLink href="/sample-documents">See sample documents</TextLink>
          </>
        }
      />

      <Panel tone="navy" aria-labelledby="steps-title">
        <Split heading="Five steps" headingId="steps-title">
          <ol className="d-steps d-steps-named">
            {processSteps.map((step, index) => (
              <li key={step}>
                <span aria-hidden="true">{index + 1}</span>
                <div>
                  <strong>{STEP_NAMES[index]}</strong>
                  {step}
                </div>
              </li>
            ))}
          </ol>
        </Split>
      </Panel>

      <Panel aria-labelledby="confidentiality-title">
        <Split heading="Confidentiality" headingId="confidentiality-title">
          <p>We sign a mutual confidentiality agreement before you share technical detail.</p>
          <p>
            Until then, keep to what is needed to scope the work: the dosage form, the stage and the target markets. Please do not put
            confidential formulation details in the quote form.
          </p>
          <p>This website shows only non-confidential information about what we do. We do not publish client names or project details.</p>
        </Split>
      </Panel>

      <Panel tone="ice" aria-labelledby="records-title">
        <Split heading="Records" headingId="records-title">
          <p>Work runs against an agreed protocol, with decisions and raw data recorded as the work is done.</p>
          <p>The ALCOA+ principles guide how we record work, and each report is written so that its results can be traced to the raw data.</p>
          <p>
            <TextLink href="/quality">Our quality and data integrity approach</TextLink>
          </p>
        </Split>
      </Panel>

      <Panel tone="lime" aria-labelledby="prepare-title">
        <Split heading="What to prepare" headingId="prepare-title">
          <SpecTable caption="What to prepare before a project" head={["Project", "What we need from you"]} rows={PREPARE} />
        </Split>
      </Panel>

      <Panel aria-labelledby="limits-title">
        <Split heading="What we do not do" headingId="limits-title">
          <LimitsList />
        </Split>
      </Panel>

      <Panel tone="ice" aria-labelledby="more-title">
        <Split heading="Read next" headingId="more-title">
          <RowList
            rows={[
              { href: "/sample-documents", title: "Sample documents", text: "How a development report, a validation report and a Module 3 quality section are organised." },
              { href: "/services", title: "Services", text: "Formulation, analytical methods, stability studies, dossier preparation and technology transfer." },
              { href: servicePagePath("formulation-development"), title: "Formulation development", text: "The formula, the process, and the report that records why they are what they are." },
              { href: "/blog/how-to-choose-pharmaceutical-cro", title: "How to choose a development partner", text: "Seven questions to ask before you sign." },
            ]}
          />
        </Split>
      </Panel>

      <NextStep />
    </SiteFrame>
  );
}
