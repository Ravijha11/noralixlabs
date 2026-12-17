import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/seo/StructuredData";
import { Chromatogram } from "@/components/services/Chromatogram";
import { ModuleTree } from "@/components/services/ModuleTree";
import { RouteMap } from "@/components/services/RouteMap";
import { StabilityPlanner } from "@/components/services/StabilityPlanner";
import { TransferSites } from "@/components/services/TransferSites";
import { ButtonLink, TextLink } from "@/components/site/buttons";
import { Photo } from "@/components/site/Photo";
import { Faqs, NextStep, PageIntro, Panel, RowList, RuleList, SiteFrame, SpecTable, Split } from "@/components/site/frame";
import { getServicePage, servicePagePath, servicePages } from "@/content/services";
import { ORG_ID, absoluteUrl, pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return servicePages.map((s) => ({ slug: s.slug }));
}

export const dynamicParams = false;

/** One visual per service, shown after "When you need this". Built with HTML, CSS and SVG; none needs a script. */
const VISUALS: Record<string, { Visual: () => React.ReactNode; tone: "navy" | "white" }> = {
  "formulation-development": { Visual: RouteMap, tone: "white" },
  "analytical-method-development-validation": { Visual: Chromatogram, tone: "navy" },
  "stability-studies": { Visual: StabilityPlanner, tone: "navy" },
  "dossier-preparation": { Visual: ModuleTree, tone: "white" },
  "technology-transfer": { Visual: TransferSites, tone: "white" },
};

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

/** One service. Order: the need (with the picture), the visual, what we do, what you receive, limits, questions, next step. */
export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = getServicePage(slug);
  if (!service) notFound();

  const path = servicePagePath(service.slug);
  const others = servicePages.filter((s) => s.slug !== service.slug);
  const visual = VISUALS[service.slug];
  const Visual = visual?.Visual;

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

      {service.photo ? (
        <div className="d-duo">
          <Photo
            sets={[{ name: service.photo.name, widths: [800, 1200] }]}
            sizes="(min-width: 1440px) 584px, (min-width: 768px) 42vw, 100vw"
            width={800}
            height={600}
            alt={service.photo.alt}
            className="d-photo-service"
            first
          />
          <Panel tone="ice" className="d-need" aria-labelledby="need-title">
            <h2 id="need-title" className="d-h2">
              When you need this
            </h2>
            <p>{service.need}</p>
          </Panel>
        </div>
      ) : (
        <Panel tone="ice" aria-labelledby="need-title">
          <Split heading="When you need this" headingId="need-title">
            <p>{service.need}</p>
          </Split>
        </Panel>
      )}

      {Visual ? <Visual /> : null}

      {/* After a white visual the panel is ice, so that two white panels do not meet. */}
      <Panel tone={visual?.tone === "white" ? "ice" : "white"} aria-labelledby="covers-title">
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
