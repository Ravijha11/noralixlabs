import Link from "next/link";

import { blogPostIndex } from "@/content/blog";

/** Server-rendered internal links from the homepage to every guide. */
export function LatestGuides() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold tracking-[0.24em] text-[#00c4b4]">GUIDES</p>
          <h2 className="text-balance font-[var(--font-serif)] text-4xl tracking-tight">
            Pharmaceutical development guides
          </h2>
          <p className="text-black/55">
            Practical, guideline-referenced articles on stability, analytical validation,
            dossiers, formulation and technology transfer.
          </p>
        </div>
        <Link href="/blog" className="text-sm font-medium text-[#00a89a] hover:underline">
          All guides →
        </Link>
      </div>
      <ul className="mt-10 grid gap-4 md:grid-cols-3">
        {blogPostIndex.map((post) => (
          <li key={post.slug}>
            <Link
              href={`/blog/${post.slug}`}
              className="glass-card block h-full p-6 transition hover:-translate-y-0.5"
            >
              <h3 className="text-base font-semibold text-[#0b1a14]">{post.meta.h1}</h3>
              <p className="mt-2 text-sm text-black/55">{post.meta.excerpt}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
