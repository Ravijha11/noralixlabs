import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getDosageForm } from "@/components/medicine/content";
import { MedicineRoot, MedicineViewport, ModelNote, OpenButton, PartDetail, PartTable } from "@/components/medicine/MedicineStage";
import { PHOTO_FORMS } from "@/components/medicine/photos";
import { JsonLd } from "@/components/seo/StructuredData";
import { ButtonLink, TextLink } from "@/components/site/buttons";
import { NextStep, PageIntro, Panel, RowList, RuleList, SiteFrame, SpecTable, Split } from "@/components/site/frame";
import { dosageFormPages, dosageFormPath, getDosageFormPage } from "@/content/dosage-forms";
import { getServicePage, servicePagePath } from "@/content/services";
import { ORG_ID, absoluteUrl, pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return dosageFormPages.map((page) => ({ slug: page.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = getDosageFormPage(slug);
  if (!page) return {};
  return pageMetadata({
    title: page.title,
    description: page.description,
    path: dosageFormPath(page.slug),
  });
}

/** One dosage form: the medicine and its parts, the development risks, and the services and guides that go with it. */
export default async function DosageFormPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getDosageFormPage(slug);
  if (!page) notFound();

  const path = dosageFormPath(page.slug);
  const medicine = getDosageForm(page.formId);
  // The pictures are made by the design team. Until both pictures of a form exist, its parts are shown as a table only.
  const hasPictures = (PHOTO_FORMS as readonly string[]).includes(page.formId);
  const quoteHref = `/rfq?dosage_form=${page.rfqValue}`;
  const others = dosageFormPages.filter((other) => other.slug !== page.slug);

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${absoluteUrl(path)}#service`,
    name: page.h1,
    serviceType: page.title,
    description: page.description,
    url: absoluteUrl(path),
    provider: { "@id": ORG_ID },
  };

  return (
    <SiteFrame>
      <JsonLd data={serviceJsonLd} />
      <PageIntro
        title={page.h1}
        crumbName={page.name}
        crumbs={[{ href: "/dosage-forms", label: "Dosage forms" }]}
        path={path}
        lead={page.lead}
        actions={
          <>
            <ButtonLink href={quoteHref} arrow>
              Request a quote
            </ButtonLink>
            <TextLink href="/contact">Ask a question</TextLink>
          </>
        }
      >
        <p className="d-small">This page covers: {page.examples.join(", ").toLowerCase()}.</p>
      </PageIntro>

      {hasPictures ? (
        <section className="d-panel d-tone-ice d-inside" aria-labelledby="inside-title">
          <MedicineRoot initialForm={page.formId} className="d-hero-grid">
            <div className="d-hero-intro">
              <h2 id="inside-title" className="d-h2">
                Inside a {medicine.object}
              </h2>
              <p className="d-lead">Open the {medicine.object}, then select a part to read what it does and why it matters in development.</p>
            </div>
            <div className="d-stage">
              <MedicineViewport sizes="(min-width: 1024px) 52vw, 100vw" />
              <div className="stage-bar">
                <OpenButton className="d-btn d-btn-white" />
                <ModelNote />
              </div>
            </div>
            <div className="d-hero-parts">
              <PartTable />
              <PartDetail />
            </div>
          </MedicineRoot>
        </section>
      ) : (
        <Panel tone="ice" aria-labelledby="inside-title">
          <Split heading={`Inside a ${medicine.object}`} headingId="inside-title">
            <SpecTable caption={`Parts of the ${medicine.object}`} head={["Part", "What it does"]} rows={medicine.parts.map((part) => [part.name, part.text])} />
          </Split>
        </Panel>
      )}

      <Panel aria-labelledby="risks-title">
        <Split heading="Development risks" headingId="risks-title">
          <p>These are the problems this dosage form most often meets in development. A project plan should say how each one will be tested for.</p>
          <SpecTable caption={`Development risks for ${page.name.toLowerCase()}`} head={["Risk", "What happens"]} rows={page.risks.map((risk) => [risk.title, risk.text])} />
        </Split>
      </Panel>

      <section className="d-panel d-services" aria-labelledby="form-services-title">
        <h2 id="form-services-title" className="d-h2">
          Services for {page.name.toLowerCase()}
        </h2>
        <table className="d-table">
          <caption className="sr-only">Services for {page.name.toLowerCase()} and what each one covers</caption>
          <thead>
            <tr>
              <th scope="col">Service</th>
              <th scope="col">What it covers</th>
            </tr>
          </thead>
          <tbody>
            {page.services.map((item) => {
              const service = getServicePage(item.slug);
              if (!service) return null;
              return (
                <tr key={item.slug}>
                  <th scope="row">
                    <Link href={servicePagePath(service.slug)}>{service.name}</Link>
                  </th>
                  <td>{item.text}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {page.limit ? (
        <Panel aria-labelledby="limits-title">
          <Split heading="Limits" headingId="limits-title">
            <RuleList items={[page.limit, "We do not manufacture commercial batches, and we do not run clinical or BA/BE studies."]} />
          </Split>
        </Panel>
      ) : null}

      <Panel tone="ice" aria-labelledby="related-title">
        <Split heading="Guides and other dosage forms" headingId="related-title">
          <RowList
            rows={[
              ...page.guides.map((guide) => ({ href: guide.href, title: guide.label, meta: "Guide" })),
              ...others.map((other) => ({ href: dosageFormPath(other.slug), title: other.name, meta: "Dosage form" })),
            ]}
          />
        </Split>
      </Panel>

      <NextStep quoteHref={quoteHref} />
    </SiteFrame>
  );
}
