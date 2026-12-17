import * as React from "react";

import { site } from "@/content/site";
import {
  LEGAL_NAME,
  ORG_ID,
  SITE_NAME,
  SITE_URL,
  WEBSITE_ID,
} from "@/lib/seo";

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output cannot close the script tag once "<" is escaped.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/**
 * Sitewide Organization + WebSite entities (rendered once, in the root layout).
 * Deliberately omitted until verified: sameAs profiles, street address,
 * ratings/reviews, FAQPage and SearchAction (there is no site search).
 */
export function StructuredData() {
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: SITE_NAME,
    legalName: LEGAL_NAME,
    alternateName: "Noralixlabs",
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/logo.png`,
      width: 585,
      height: 180,
    },
    description:
      "Pharmaceutical product development company in India: formulation development, analytical method development and validation, stability studies, packaging compatibility, technology transfer and CTD Module 3 documentation support.",
    address: { "@type": "PostalAddress", addressCountry: "IN" },
    // The same phone and email the pages show (src/content/site.ts). Left out while they are empty.
    ...(site.phone ? { telephone: site.phone } : {}),
    ...(site.email ? { email: site.email } : {}),
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "sales",
        url: `${SITE_URL}/contact`,
        ...(site.phone ? { telephone: site.phone } : {}),
        ...(site.email ? { email: site.email } : {}),
        availableLanguage: ["English"],
      },
    ],
    knowsAbout: [
      "Pharmaceutical formulation development",
      "Analytical method development and validation (ICH Q2(R2), ICH Q14)",
      "Stability studies (ICH Q1A(R2), ICH Q1B)",
      "CTD Module 3 quality documentation",
      "Pharmaceutical technology transfer",
      "Packaging compatibility studies",
      "API and excipient vendor qualification",
    ],
  };

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: SITE_NAME,
    inLanguage: "en",
    publisher: { "@id": ORG_ID },
  };

  return (
    <>
      <JsonLd data={organization} />
      <JsonLd data={website} />
    </>
  );
}

