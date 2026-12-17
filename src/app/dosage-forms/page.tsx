import type { Metadata } from "next";

import { ButtonLink, TextLink } from "@/components/site/buttons";
import { NextStep, PageIntro, RowList, SiteFrame } from "@/components/site/frame";
import { Photo } from "@/components/site/Photo";
import { dosageFormPages, dosageFormPath } from "@/content/dosage-forms";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Dosage Form Development Services",
  description:
    "Formulation and analytical development for tablets, capsules, injectables, semi-solids, liquid orals, powders and sachets, with transfer-ready documentation.",
  path: "/dosage-forms",
  ogHeadline: "Dosage form development: tablets to injectables",
});

export default function DosageFormsPage() {
  return (
    <SiteFrame>
      <PageIntro
        title="Pharmaceutical dosage form development"
        crumbName="Dosage forms"
        path="/dosage-forms"
        lead="From tablets and capsules to injectables, semi-solids, liquid orals and dry powders. Choose a dosage form to see the development risks we plan for, and the services and guides that go with it."
        actions={
          <>
            <ButtonLink href="/rfq" arrow>
              Request a quote
            </ButtonLink>
            <TextLink href="/services">See all services</TextLink>
          </>
        }
      />

      <section className="d-panel d-forms" aria-labelledby="choose-title">
        <Photo
          sets={[
            { name: "photo-w1", widths: [900, 1792], media: "(min-width: 768px)" },
            { name: "photo-w1-phone", widths: [800, 1200] },
          ]}
          sizes="(min-width: 1440px) 1408px, 100vw"
          first
          width={800}
          height={600}
          alt="A tablet, a capsule, an injection vial, an ointment tube, a syrup bottle and a sachet."
          className="d-photo-w1"
        />
        <div className="d-forms-body d-forms-choose">
          <h2 id="choose-title" className="d-h2">
            Choose a dosage form
          </h2>
          <RowList
            rows={dosageFormPages.map((page) => ({
              href: dosageFormPath(page.slug),
              title: page.name,
              text: page.summary,
              meta: page.examples.join(", "),
            }))}
          />
        </div>
      </section>

      <NextStep />
    </SiteFrame>
  );
}
