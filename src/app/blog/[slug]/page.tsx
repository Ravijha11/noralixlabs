import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { blogPostIndex, getPostMetaBySlug } from "@/content/blog";
import { Breadcrumbs, JsonLd } from "@/components/seo/StructuredData";
import { ORG_ID, SITE_NAME, absoluteUrl, ogImageUrl, pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return blogPostIndex.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const post = getPostMetaBySlug(params.slug);
  if (!post) return {};
  return pageMetadata({
    title: post.meta.title,
    description: post.meta.excerpt,
    path: `/blog/${post.slug}`,
    ogHeadline: post.meta.h1,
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

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = getPostMetaBySlug(params.slug);
  if (!post) notFound();

  const mdxModule = await loadPost(params.slug);
  if (!mdxModule) notFound();
  const Component = mdxModule.default;

  const url = absoluteUrl(`/blog/${post.slug}`);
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
    image: absoluteUrl(ogImageUrl(post.meta.h1)),
    inLanguage: "en",
    author: { "@type": "Organization", "@id": ORG_ID, name: SITE_NAME },
    publisher: { "@id": ORG_ID },
  };

  return (
    <article className="mx-auto w-full max-w-3xl px-4 pb-24 pt-24 sm:px-6 lg:px-8">
      <JsonLd data={article} />
      <Breadcrumbs
        crumbs={[
          { name: "Blog", path: "/blog" },
          { name: post.meta.title, path: `/blog/${post.slug}` },
        ]}
      />
      <header className="mt-6 space-y-4">
        <p className="text-xs font-semibold tracking-[0.24em] text-[#00c4b4]">GUIDE</p>
        <h1 className="text-balance font-[var(--font-serif)] text-4xl tracking-tight sm:text-5xl">
          {post.meta.h1}
        </h1>
        <p className="text-sm text-black/55">
          By {SITE_NAME} · Published{" "}
          <time dateTime={post.meta.date}>{formatDate(post.meta.date)}</time>
          {post.meta.updated && post.meta.updated !== post.meta.date ? (
            <>
              {" "}
              · Updated <time dateTime={post.meta.updated}>{formatDate(post.meta.updated)}</time>
            </>
          ) : null}
        </p>
        <p className="text-pretty text-base text-black/60">{post.meta.excerpt}</p>
      </header>

      <div className="prose mt-10 max-w-none">
        <Component />
      </div>

      <aside className="mt-14 space-y-6 border-t border-black/10 pt-10" aria-label="Related">
        <div className="rounded-2xl border border-black/10 bg-[#eef7f4] p-6">
          <h2 className="text-lg font-semibold text-[#0b1a14]">Work with Noralix Labs</h2>
          <p className="mt-2 text-sm text-black/60">
            This guide relates to our{" "}
            <Link href={post.meta.service.href} className="text-[#00a89a] hover:underline">
              {post.meta.service.label.toLowerCase()}
            </Link>{" "}
            work. Tell us your dosage form, stage and target market and we will propose a scope.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/rfq" className="button is-primary inline-flex">
              Request a Quote
            </Link>
            <Link
              href="/services"
              className="inline-flex h-11 items-center rounded-full border border-black/15 px-5 text-sm font-medium hover:bg-black/5"
            >
              All services
            </Link>
          </div>
        </div>
        {related.length > 0 ? (
          <div>
            <h2 className="text-lg font-semibold text-[#0b1a14]">Related guides</h2>
            <ul className="mt-3 space-y-2">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={`/blog/${r.slug}`} className="text-[#00a89a] hover:underline">
                    {r.meta.h1}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </aside>
    </article>
  );
}
