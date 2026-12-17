import type { MetadataRoute } from "next";

import { blogPostIndex } from "@/content/blog";
import { DOSAGE_FORMS_MODIFIED, dosageFormPages, dosageFormPath } from "@/content/dosage-forms";
import { servicePagePath, servicePages } from "@/content/services";
import { absoluteUrl } from "@/lib/seo";

/**
 * Only canonical, indexable URLs. Redirected legacy paths (/expertise,
 * /capabilities) and the noindex /privacy page are not listed. lastModified is the date the page's
 * content last changed — update it when you edit a page, never "now".
 */
// The date the redesigned pages were written. Set it to the real date of the change when the redesign goes live.
const REDESIGN = "2026-12-17";

const pages: { path: string; lastModified: string; priority: number }[] = [
  { path: "/", lastModified: REDESIGN, priority: 1 },
  { path: "/services", lastModified: REDESIGN, priority: 0.9 },
  { path: "/dosage-forms", lastModified: REDESIGN, priority: 0.8 },
  { path: "/how-we-work", lastModified: REDESIGN, priority: 0.7 },
  { path: "/sample-documents", lastModified: REDESIGN, priority: 0.7 },
  { path: "/quality", lastModified: REDESIGN, priority: 0.6 },
  { path: "/about", lastModified: REDESIGN, priority: 0.6 },
  { path: "/blog", lastModified: REDESIGN, priority: 0.7 },
  { path: "/rfq", lastModified: REDESIGN, priority: 0.7 },
  { path: "/contact", lastModified: REDESIGN, priority: 0.6 },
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
    lastModified: new Date(REDESIGN),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const dosageFormEntries = dosageFormPages.map((page) => ({
    url: absoluteUrl(dosageFormPath(page.slug)),
    lastModified: new Date(DOSAGE_FORMS_MODIFIED),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticEntries, ...serviceEntries, ...dosageFormEntries, ...blogEntries];
}
