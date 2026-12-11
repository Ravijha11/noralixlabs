import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Breadcrumbs, JsonLd } from "@/components/seo/StructuredData";
import {
  getServicePage,
  processSteps,
  servicePagePath,
  servicePages,
} from "@/content/services";
import { ORG_ID, absoluteUrl, pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return servicePages.map((s) => ({ slug: s.slug }));
}

export const dynamicParams = false;

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const service = getServicePage(params.slug);
  if (!service) return {};
  return pageMetadata({
    title: service.title,
    description: service.description,
    path: servicePagePath(service.slug),
    ogHeadline: service.h1,
  });
}

const sectionHeading = "font-[var(--font-serif)] text-3xl tracking-tight text-[#0b1a14]";

export default function ServiceDetailPage({ params }: { params: { slug: string } }) {
  const service = getServicePage(params.slug);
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
    <div className="pt-20">
      <JsonLd data={serviceJsonLd} />
      <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8">
        <Breadcrumbs
          crumbs={[
            { name: "Services", path: "/services" },
            { name: service.name, path },
          ]}
        />

        <header className="py-10">
          <div className="text-xs font-semibold tracking-[0.24em] text-[#00c4b4]">SERVICE</div>
          <h1 className="mt-4 text-balance font-[var(--font-serif)] text-4xl tracking-tight text-[#0b1a14] sm:text-5xl">
            {service.h1}
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-black/65">{service.lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/rfq" className="button is-primary inline-flex">
              Request a Quote
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-11 items-center rounded-full border border-black/15 px-5 text-sm font-medium text-[#0b1a14] hover:bg-black/5"
            >
              Ask a question
            </Link>
          </div>
        </header>

        <section className="py-10" aria-labelledby="covers">
          <h2 id="covers" className={sectionHeading}>
            What the service covers
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {service.covers.map((item) => (
              <div key={item.title} className="glass-card p-6">
                <h3 className="text-base font-semibold text-[#0b1a14]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-black/60">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="py-10" aria-labelledby="deliverables">
          <h2 id="deliverables" className={sectionHeading}>
            What you receive
          </h2>
          <ul className="mt-6 space-y-3">
            {service.deliverables.map((d) => (
              <li key={d} className="flex gap-3 text-black/70">
                <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00c4b4]" />
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="py-10" aria-labelledby="process">
          <h2 id="process" className={sectionHeading}>
            How a project runs
          </h2>
          <ol className="mt-6 space-y-4">
            {processSteps.map((step, i) => (
              <li key={step} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#00c4b4]/40 text-sm font-semibold text-[#00a89a]">
                  {i + 1}
                </span>
                <span className="pt-1 text-black/70">{step}</span>
              </li>
            ))}
          </ol>
          <div className="mt-8 rounded-2xl border border-black/10 bg-black/[0.02] p-6">
            <h3 className="text-sm font-semibold text-[#0b1a14]">Scope notes</h3>
            <ul className="mt-2 space-y-2 text-sm text-black/60">
              {service.scopeNotes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="py-10" aria-labelledby="questions">
          <h2 id="questions" className={sectionHeading}>
            Common questions
          </h2>
          <div className="mt-6 divide-y divide-black/10 border-y border-black/10">
            {service.faqs.map((f) => (
              <div key={f.q} className="py-5">
                <h3 className="font-semibold text-[#0b1a14]">{f.q}</h3>
                <p className="mt-2 leading-relaxed text-black/65">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-8 py-10 sm:grid-cols-2" aria-label="Related reading">
          <div>
            <h2 className="text-lg font-semibold text-[#0b1a14]">Related guides</h2>
            <ul className="mt-3 space-y-2">
              {service.guides.map((g) => (
                <li key={g.href}>
                  <Link href={g.href} className="text-[#00a89a] underline-offset-2 hover:underline">
                    {g.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#0b1a14]">Other services</h2>
            <ul className="mt-3 space-y-2">
              {others.map((s) => (
                <li key={s.slug}>
                  <Link
                    href={servicePagePath(s.slug)}
                    className="text-[#00a89a] underline-offset-2 hover:underline"
                  >
                    {s.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/services" className="text-[#00a89a] underline-offset-2 hover:underline">
                  All development services
                </Link>
              </li>
            </ul>
          </div>
        </section>
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-black/10 bg-[#080d1a] p-8 text-white">
          <h2 className="font-[var(--font-serif)] text-3xl tracking-tight">Scope your project</h2>
          <p className="mt-3 max-w-2xl text-white/75">
            Tell us the dosage form, development stage and target markets. We will reply by email
            with a proposed scope and the information we need from you.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/rfq" className="button is-primary inline-flex">
              Request a Quote
            </Link>
            <Link
              href="/dosage-forms"
              className="inline-flex h-11 items-center rounded-full border border-white/40 px-5 text-sm font-medium hover:bg-white/10"
            >
              Dosage forms we develop
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
