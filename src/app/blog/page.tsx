import Link from "next/link";
import type { Metadata } from "next";

import { blogPostIndex } from "@/content/blog";
import { Breadcrumbs } from "@/components/seo/StructuredData";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Pharmaceutical Development Guides",
  description:
    "Practical guides on ICH stability studies, ICH Q2(R2) method validation, CTD and eCTD dossiers, tablet formulation and pharmaceutical technology transfer.",
  path: "/blog",
});

export default function BlogIndexPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-24 pt-24 sm:px-6 lg:px-8">
      <Breadcrumbs crumbs={[{ name: "Blog", path: "/blog" }]} />
      <div className="mt-6 space-y-4">
        <p className="text-xs font-semibold tracking-[0.24em] text-[#00c4b4]">GUIDES</p>
        <h1 className="text-balance font-[var(--font-serif)] text-5xl tracking-tight">
          Pharmaceutical development guides &amp; checklists
        </h1>
        <p className="max-w-2xl text-black/55">
          Written for pharma development, QA and regulatory teams: technical, practical and
          referenced to the ICH guidelines. Need hands-on help? See our{" "}
          <Link href="/services" className="text-[#00a89a] hover:underline">
            development services
          </Link>
          .
        </p>
      </div>

      <ul className="mt-12 grid gap-4 md:grid-cols-2">
        {blogPostIndex.map((post) => (
          <li key={post.slug}>
            <Link
              href={`/blog/${post.slug}`}
              className="glass-card group block h-full p-7 transition hover:-translate-y-0.5"
            >
              <time dateTime={post.meta.date} className="text-xs text-black/50">
                {post.meta.date}
              </time>
              <h2 className="mt-2 text-lg font-semibold text-[#0b1a14]">{post.meta.h1}</h2>
              <p className="mt-3 text-sm text-black/55">{post.meta.excerpt}</p>
              <span className="mt-5 inline-block text-sm font-medium text-[#00a89a]">
                Read the guide →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
