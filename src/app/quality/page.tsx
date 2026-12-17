import type { Metadata } from "next";
import Link from "next/link";

import { ButtonLink, TextLink } from "@/components/site/buttons";
import { NextStep, PageIntro, Panel, RuleList, SiteFrame, SpecTable, Split } from "@/components/site/frame";
import { servicePagePath } from "@/content/services";
import { CertificateBlock } from "@/components/site/proof";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Quality and Data Integrity Approach",
  description:
    "How Noralix Labs approaches quality: documentation-first development, ICH-guided stability design, analytical rigour and data integrity (ALCOA+).",
  path: "/quality",
});

/* The guidelines our work is aligned to (claims register G10). Each line gives the guideline's own subject. */
const GUIDELINES: [string, string][] = [
  ["ICH Q1", "Stability testing of drug substances and drug products, including photostability. Adopted by ICH on 17 November 2026; it replaces ICH Q1A to Q1F and Q5C. Each regulator brings it into force on its own schedule."],
  ["ICH Q2(R2)", "Validation of analytical procedures"],
  ["ICH Q3A and Q3B", "Impurities in new drug substances and in new drug products"],
  ["ICH Q6A", "Specifications: test procedures and acceptance criteria"],
  ["ICH Q8(R2)", "Pharmaceutical development"],
  ["ICH Q9(R1)", "Quality risk management"],
  ["ICH Q10", "Pharmaceutical quality system"],
  ["ICH Q14", "Analytical procedure development"],
  ["ICH M4Q", "The Common Technical Document: quality (Module 3)"],
];

/* ALCOA+ is the common shorthand for the properties of a trustworthy record. */
const ALCOA: [string, string][] = [
  ["Attributable", "It is clear who did the work and when."],
  ["Legible", "The record can be read for as long as it is kept."],
  ["Contemporaneous", "It is written when the work is done, not afterwards."],
  ["Original", "The first record, or a verified copy, is kept."],
  ["Accurate", "It shows what happened, and corrections stay visible."],
  ["Complete, consistent, enduring and available", "Nothing is left out, the sequence of events is clear, and the record lasts and can be found when it is needed."],
];

export default function QualityPage() {
  return (
    <SiteFrame>
      <PageIntro
        title="Quality and data integrity approach"
        crumbName="Quality"
        path="/quality"
        lead="How we make decisions and how we record them: documentation first, stability and analytical work aligned to the ICH guidelines, and records kept so that a result can be traced to its raw data."
        actions={
          <>
            <ButtonLink href="/rfq" arrow>
              Request a quote
            </ButtonLink>
            <TextLink href="/how-we-work">How we work</TextLink>
          </>
        }
      />

      <Panel tone="ice" aria-labelledby="approach-title">
        <Split heading="Four habits" headingId="approach-title">
          <SpecTable
            caption="Our approach to quality"
            head={["Habit", "What it means"]}
            rows={[
              ["Documentation first", "The protocol and the acceptance criteria are written before testing starts, to reduce rework and to make review easier."],
              ["Stability designed for your markets", "Conditions and packs are chosen for the climatic zones of the countries you plan to file in."],
              ["Analytical rigour", "Methods are developed and validated in line with ICH Q2(R2) and ICH Q14, with system suitability criteria set from development data."],
              ["Traceable records", "Decisions and raw data are recorded as the work is done, so each result in a report can be traced."],
            ]}
          />
        </Split>
      </Panel>

      <Panel aria-labelledby="standards-title">
        <Split heading="Guidelines we follow" headingId="standards-title">
          <p>Our work is aligned to these ICH guidelines. This describes how we plan and report work. It is not a certificate.</p>
          <SpecTable caption="ICH guidelines our work is aligned to" head={["Guideline", "Subject"]} rows={GUIDELINES} />
        </Split>
      </Panel>

      <Panel tone="ice" aria-labelledby="records-title">
        <Split heading="How we keep records" headingId="records-title">
          <p>The ALCOA+ principles guide how we record work.</p>
          <SpecTable caption="The ALCOA+ principles" head={["Principle", "What it asks of a record"]} rows={ALCOA} />
        </Split>
      </Panel>

      <Panel tone="lime" aria-labelledby="evidence-title">
        <Split heading="Evidence you receive" headingId="evidence-title">
          <p>You do not have to take the approach on trust. These documents show it in each project.</p>
          <RuleList
            items={[
              "A protocol you approve before samples are placed or testing starts",
              "A validation protocol with predefined acceptance criteria",
              "A validation report traceable to raw data",
              "A cross-reference table linking each Module 3 section to its source report",
            ]}
          />
          <p className="d-actions">
            <TextLink href="/sample-documents">See how our reports are organised</TextLink>
            <TextLink href={servicePagePath("analytical-method-development-validation")}>Analytical method development and validation</TextLink>
          </p>
        </Split>
      </Panel>

      <Panel aria-labelledby="confidentiality-title">
        <Split heading="Confidentiality" headingId="confidentiality-title">
          <p>
            We can share only non-confidential capability information on the website. Please do not put confidential formulation
            details in the quote form. Once we have replied, we agree how you send specifications or existing data. See the <Link href="/services">services we offer</Link> and our{" "}
            <Link href="/blog/analytical-method-validation-ich-q2">method validation checklist</Link>.
          </p>
        </Split>
      </Panel>

      {/* Hidden until src/content/proof.ts holds real content. */}
      <CertificateBlock />

      <NextStep />
    </SiteFrame>
  );
}
