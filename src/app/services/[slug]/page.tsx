import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/seo/StructuredData";
import { ButtonLink, TextLink } from "@/components/site/buttons";
import { Faqs, NextStep, PageIntro, Panel, RowList, RuleList, SiteFrame, SpecTable, Split } from "@/components/site/frame";
import { getServicePage, servicePagePath, servicePages } from "@/content/services";
import { ORG_ID, absoluteUrl, pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return servicePages.map((s) => ({ slug: s.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = getServicePage(slug);
  if (!service) return {};
  return pageMetadata({
    title: service.title,
    description: service.description,
    path: servicePagePath(service.slug),
  });
}

/** One service. Order: the need, what we do, what you receive, limits, questions, next step. */
export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = getServicePage(slug);
  if (!service) notFound();

  const path = servicePagePath(service.slug);
  const others = servicePages.filter((s) => s.slug !== service.slug);

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${absoluteUrl(path)}#service`,
    name: service.h1,
    serviceType: service.serviceType,
    description: service.description,
    url: absoluteUrl(path),
    provider: { "@id": ORG_ID },
  };

  return (
    <SiteFrame>
      <JsonLd data={serviceJsonLd} />
      <PageIntro
        title={service.h1}
        crumbName={service.name}
        crumbs={[{ href: "/services", label: "Services" }]}
        path={path}
        lead={service.lead}
        actions={
          <>
            <ButtonLink href={`/rfq?service=${service.slug}`} arrow>
              Request a quote
            </ButtonLink>
            <TextLink href="/contact">Ask a question</TextLink>
          </>
        }
      />

      <Panel tone="ice" aria-labelledby="need-title">
        <Split heading="When you need this" headingId="need-title">
          <p>{service.need}</p>
        </Split>
      </Panel>

      <Panel aria-labelledby="covers-title">
        <Split heading="What we do" headingId="covers-title">
          <SpecTable caption={`What ${service.name.toLowerCase()} covers`} head={["Work", "What it involves"]} rows={service.covers.map((item) => [item.title, item.text])} />
        </Split>
      </Panel>

      <Panel tone="lime" aria-labelledby="receive-title">
        <Split heading="What you receive" headingId="receive-title">
          <RuleList items={service.deliverables} />
          <p>
            <TextLink href="/sample-documents">See how our reports are organised</TextLink>
          </p>
          <p>
            <TextLink href="/quality">How we keep records and data integrity</TextLink>
          </p>
        </Split>
      </Panel>

      <Panel tone="ice" aria-labelledby="limits-title">
        <Split heading="Limits" headingId="limits-title">
          <RuleList items={service.scopeNotes} />
        </Split>
      </Panel>

      <Panel aria-labelledby="faq-title">
        <Split heading="Questions" headingId="faq-title">
          <Faqs items={service.faqs} />
        </Split>
      </Panel>

      <Panel tone="ice" aria-labelledby="related-title">
        <Split heading="Related guides and services" headingId="related-title">
          <RowList rows={[...service.guides.map((guide) => ({ href: guide.href, title: guide.label, meta: "Guide" })), ...others.map((other) => ({ href: servicePagePath(other.slug), title: other.name, meta: "Service" }))]} />
        </Split>
      </Panel>

      <NextStep title="How a project runs" steps />
    </SiteFrame>
  );
}
