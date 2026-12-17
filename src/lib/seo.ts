import type { Metadata } from "next";

import { ogCards, ogImagePath } from "@/content/og";

export const SITE_URL = "https://www.noralixlabs.com";
export const SITE_NAME = "Noralix Labs";
export const LEGAL_NAME = "Noralix Labs Pvt Ltd";
export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Absolute URL for a site path ("/" → "https://www.noralixlabs.com"). */
export function absoluteUrl(path: string): string {
  if (path === "/" || path === "") return SITE_URL;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

type PageMetaInput = {
  /** Page title without the brand (the layout template appends " | Noralix Labs"). */
  title: string;
  /** Use when the full title should not get the brand suffix (e.g. homepage). */
  absoluteTitle?: boolean;
  description: string;
  path: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  noindex?: boolean;
};

/**
 * Single source for page metadata: self-referencing canonical, Open Graph,
 * Twitter card and a per-page social image (src/content/og.ts).
 */
export function pageMetadata({
  title,
  absoluteTitle,
  description,
  path,
  type = "website",
  publishedTime,
  modifiedTime,
  noindex,
}: PageMetaInput): Metadata {
  const url = absoluteUrl(path);
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  const image = {
    url: ogImagePath(path),
    width: 1200,
    height: 630,
    type: "image/png",
    alt: ogCards[path]?.headline ?? title,
  };

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type,
      url,
      siteName: SITE_NAME,
      locale: "en_IN",
      title: fullTitle,
      description,
      images: [image],
      ...(type === "article" ? { publishedTime, modifiedTime, authors: [SITE_NAME] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image.url],
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

export type Crumb = { name: string; path: string };

export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...crumbs].map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  };
}
