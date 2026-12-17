import type { Metadata } from "next";
import Link from "next/link";

import { NextStep, PageIntro, Panel, RowList, SiteFrame, Split } from "@/components/site/frame";
import { blogPostIndex } from "@/content/blog";
import { servicePagePath, servicePages } from "@/content/services";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Pharmaceutical Development Guides",
  description:
    "Practical guides on ICH stability studies, ICH Q2(R2) method validation, CTD and eCTD dossiers, tablet formulation and pharmaceutical technology transfer.",
  path: "/blog",
});

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

export default function BlogIndexPage() {
  return (
    <SiteFrame>
      <PageIntro title="Pharmaceutical development guides &amp; checklists" crumbName="Guides" path="/blog">
        <p className="d-lead">
          Written for pharma development, QA and regulatory teams: technical, practical and referenced to the ICH guidelines. Need hands-on help?
          See our <Link href="/services">development services</Link>.
        </p>
      </PageIntro>

      <section className="d-panel d-tone-ice d-guide-index" aria-labelledby="guides-title">
        <h2 id="guides-title" className="d-h2">
          {blogPostIndex.length} guides
        </h2>
        <RowList
          rows={blogPostIndex.map((post) => ({
            href: `/blog/${post.slug}`,
            title: post.meta.h1,
            text: post.meta.excerpt,
            meta: `Updated ${formatDate(post.meta.updated ?? post.meta.date)}`,
          }))}
        />
      </section>

      <Panel aria-labelledby="services-title">
        <Split heading="The services behind the guides" headingId="services-title">
          <RowList rows={servicePages.map((service) => ({ href: servicePagePath(service.slug), title: service.name, meta: "Service" }))} />
        </Split>
      </Panel>

      <NextStep />
    </SiteFrame>
  );
}
