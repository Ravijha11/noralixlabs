import type { MetadataRoute } from "next";

import { blogPostIndex } from "@/content/blog";
import { servicePagePath, servicePages } from "@/content/services";
import { absoluteUrl } from "@/lib/seo";

/**
 * Only canonical, indexable URLs. Redirected legacy paths (/expertise,
 * /capabilities) and the noindex /privacy page are not listed. lastModified is the date the page's
 * content last changed — update it when you edit a page, never "now".
 */
const pages: { path: string; lastModified: string; priority: number }[] = [
  { path: "/", lastModified: "2026-12-11", priority: 1 },
  { path: "/services", lastModified: "2026-12-11", priority: 0.9 },
  { path: "/dosage-forms", lastModified: "2026-12-11", priority: 0.8 },
  { path: "/quality", lastModified: "2026-12-11", priority: 0.6 },
  { path: "/about", lastModified: "2026-12-11", priority: 0.6 },
  { path: "/blog", lastModified: "2026-12-11", priority: 0.7 },
  { path: "/rfq", lastModified: "2026-12-11", priority: 0.7 },
  { path: "/contact", lastModified: "2026-12-11", priority: 0.6 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const staticEntries = pages.map((p) => ({
    url: absoluteUrl(p.path),
    lastModified: new Date(p.lastModified),
    changeFrequency: "monthly" as const,
    priority: p.priority,
  }));

  const blogEntries = blogPostIndex.map((p) => ({
    url: absoluteUrl(`/blog/${p.slug}`),
    lastModified: new Date(p.meta.updated ?? p.meta.date),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const serviceEntries = servicePages.map((s) => ({
    url: absoluteUrl(servicePagePath(s.slug)),
    lastModified: new Date("2026-12-11"),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [...staticEntries, ...serviceEntries, ...blogEntries];
}
