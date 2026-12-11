import type { Metadata } from "next";

import { ContactSection } from "@/components/landing/ContactSection";
import { pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/StructuredData";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact Us",
  description:
    "Contact Noralix Labs about formulation, analytical, stability or dossier work. Share your dosage form, stage and target market and we will reply by email.",
  path: "/contact",
  ogHeadline: "Contact Noralix Labs",
});

export default function ContactPage() {
  return (
    <div className="pt-16">
      <JsonLd data={breadcrumbJsonLd([{ name: "Contact", path: "/contact" }])} />
      <ContactSection standalone />
    </div>
  );
}
