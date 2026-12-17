import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/seo/StructuredData";
import { ButtonLink, TextLink } from "@/components/site/buttons";
import { NextStep, PageIntro, Panel, RowList, SiteFrame, Split } from "@/components/site/frame";
import { Photo } from "@/components/site/Photo";
import { getServicePage } from "@/content/services";
import { blogPostIndex, getPostMetaBySlug } from "@/content/blog";
import { guideSources } from "@/content/blog/sources";
import { ogImagePath } from "@/content/og";
import { ORG_ID, SITE_NAME, absoluteUrl, pageMetadata } from "@/lib/seo";
import { headingText, slugify } from "@/lib/slug";

export function generateStaticParams() {
  return blogPostIndex.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostMetaBySlug(slug);
  if (!post) return {};
  return pageMetadata({
    title: post.meta.title,
    description: post.meta.excerpt,
    path: `/blog/${post.slug}`,
    type: "article",
    publishedTime: post.meta.date,
    modifiedTime: post.meta.updated ?? post.meta.date,
  });
}

async function loadPost(slug: string) {
  switch (slug) {
    case "ich-q1a-stability-studies-guide":
      return await import("@/content/blog/ich-q1a-stability-studies-guide.mdx");
    case "ctd-vs-ectd-dossier-guide":
      return await import("@/content/blog/ctd-vs-ectd-dossier-guide.mdx");
    case "tablet-formulation-development-process":
      return await import("@/content/blog/tablet-formulation-development-process.mdx");
    case "how-to-choose-pharmaceutical-cro":
      return await import("@/content/blog/how-to-choose-pharmaceutical-cro.mdx");
    case "analytical-method-validation-ich-q2":
      return await import("@/content/blog/analytical-method-validation-ich-q2.mdx");
    case "pharmaceutical-technology-transfer-guide":
      return await import("@/content/blog/pharmaceutical-technology-transfer-guide.mdx");
    case "cdmo-services-explained":
      return await import("@/content/blog/cdmo-services-explained.mdx");
    case "hplc-method-development-steps":
      return await import("@/content/blog/hplc-method-development-steps.mdx");
    case "dissolution-method-development":
      return await import("@/content/blog/dissolution-method-development.mdx");
    case "accelerated-vs-long-term-stability":
      return await import("@/content/blog/accelerated-vs-long-term-stability.mdx");
    case "analytical-method-validation-vs-verification-vs-transfer":
      return await import("@/content/blog/analytical-method-validation-vs-verification-vs-transfer.mdx");
    case "forced-degradation-studies-guide":
      return await import("@/content/blog/forced-degradation-studies-guide.mdx");
    default:
      return null;
  }
}

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** The second-level headings of a guide, read from its file when the page is built. */
function headingsOf(slug: string) {
  const text = readFileSync(join(process.cwd(), "src", "content", "blog", `${slug}.mdx`), "utf8");
  return Array.from(text.matchAll(/^## (.+)$/gm), (match) => {
    const title = headingText(match[1]);
    return { id: slugify(title), title };
  });
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostMetaBySlug(slug);
  if (!post) notFound();

  const mdxModule = await loadPost(slug);
  if (!mdxModule) notFound();
  const Component = mdxModule.default;

  const path = `/blog/${post.slug}`;
  const url = absoluteUrl(path);
  const updated = post.meta.updated && post.meta.updated !== post.meta.date ? post.meta.updated : null;
  const headings = headingsOf(post.slug);
  const sources = guideSources[post.slug] ?? [];
  const contentsCount = headings.length + (sources.length > 0 ? 1 : 0);
  const contentsList = (
    <ol>
      {headings.map((heading) => (
        <li key={heading.id}>
          <a href={`#${heading.id}`}>{heading.title}</a>
        </li>
      ))}
      {sources.length > 0 ? (
        <li>
          <a href="#sources-title">Sources</a>
        </li>
      ) : null}
    </ol>
  );
  // The one service this guide supports. A guide that points at the list of services has no card.
  const service = getServicePage(post.meta.service.href.replace("/services/", ""));
  const related = post.meta.related
    .map((slug) => getPostMetaBySlug(slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.meta.h1,
    description: post.meta.excerpt,
    datePublished: post.meta.date,
    dateModified: post.meta.updated ?? post.meta.date,
    mainEntityOfPage: url,
    url,
    image: absoluteUrl(ogImagePath(path)),
    inLanguage: "en",
    author: { "@type": "Organization", "@id": ORG_ID, name: SITE_NAME },
    publisher: { "@id": ORG_ID },
  };

  return (
    <SiteFrame>
      <JsonLd data={article} />
      <article className="d-article">
        <PageIntro title={post.meta.h1} crumbName={post.meta.title} crumbs={[{ href: "/blog", label: "Guides" }]} path={path} lead={post.meta.excerpt}>
          <p className="d-small d-article-meta">
            By {SITE_NAME}. Published <time dateTime={post.meta.date}>{formatDate(post.meta.date)}</time>
            {updated ? (
              <>
                . Last updated <time dateTime={updated}>{formatDate(updated)}</time>
              </>
            ) : null}
            .
          </p>
        </PageIntro>

        <Panel tone="lime" className="d-answer" aria-labelledby="answer-title">
          <div>
            <h2 id="answer-title" className="d-h3">
              Short answer
            </h2>
            <p className="d-lead">{post.meta.answer}</p>
          </div>
          <div>
            <h2 className="d-h3">Key points</h2>
            <ul className="d-list">
              {post.meta.keyPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        </Panel>

        <div className="d-panel d-reading">
          {headings.length > 0 ? (
            <>
              {/* Below 1024 px the list comes before the text, so it is a closed <details>: one line until the reader opens it. */}
              <details className="d-contents d-contents-fold">
                <summary>
                  In this guide <span>{contentsCount} sections</span>
                </summary>
                {contentsList}
              </details>
              {/* From 1024 px the same list stays beside the text. Only one of the two is ever displayed. */}
              <nav className="d-contents d-contents-side" aria-labelledby="contents-title">
                <h2 id="contents-title">In this guide</h2>
                {contentsList}
              </nav>
            </>
          ) : null}
          <div className="d-prose">
            <Component />
          </div>
        </div>

        {sources.length > 0 ? (
          <Panel tone="ice" aria-labelledby="sources-title">
            <Split heading="Sources" headingId="sources-title">
              <p>The guidelines this guide refers to. Read the current version on the publisher&rsquo;s own page before you rely on a detail.</p>
              <ul className="d-list d-sources">
                {sources.map((source) => (
                  <li key={source.name}>
                    <strong>{source.name}</strong>. {source.subject}.{" "}
                    {source.href ? (
                      <a href={source.href} rel="noopener noreferrer">
                        {source.publisher}
                      </a>
                    ) : (
                      source.publisher
                    )}
                    .
                  </li>
                ))}
              </ul>
            </Split>
          </Panel>
        ) : null}
      </article>

      {service ? (
        <div className="d-duo d-service-card">
          {service.photo ? (
            <Photo
              sets={[{ name: service.photo.name, widths: [800, 1200] }]}
              sizes="(min-width: 1440px) 584px, (min-width: 1024px) 42vw, 100vw"
              width={800}
              height={600}
              alt={service.photo.alt}
              className="d-photo-service"
            />
          ) : null}
          <Panel tone="navy" className="d-need" aria-labelledby="service-card-title">
            <p className="d-small">The service behind this guide</p>
            <h2 id="service-card-title" className="d-h2">
              {service.name}
            </h2>
            <p>{service.need}</p>
            <p className="d-actions">
              <ButtonLink href={post.meta.service.href} tone="lime" arrow>
                See the service
              </ButtonLink>
              <TextLink href={`/rfq?service=${service.slug}`}>Request a quote</TextLink>
            </p>
          </Panel>
        </div>
      ) : null}

      <Panel aria-labelledby="related-title">
        <Split heading="Related" headingId="related-title">
          <RowList
            rows={[
              ...(service ? [] : [{ href: post.meta.service.href, title: post.meta.service.label, meta: "Service" }]),
              ...related.map((item) => ({ href: `/blog/${item.slug}`, title: item.meta.h1, meta: "Guide" })),
            ]}
          />
        </Split>
      </Panel>

      <NextStep text={`This guide relates to our ${post.meta.service.label.toLowerCase()} work. Tell us your dosage form, stage and target market and we will propose a scope.`} />
    </SiteFrame>
  );
}
