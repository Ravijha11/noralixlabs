import type { Metadata } from "next";
import Link from "next/link";

import { ServicesSection } from "@/components/landing/ServicesSection";
import { Breadcrumbs } from "@/components/seo/StructuredData";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Pharmaceutical Development Services",
  description:
    "Formulation development, analytical method validation, stability studies, packaging compatibility, vendor qualification and CTD Module 3 support in India.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <div className="pt-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <Breadcrumbs crumbs={[{ name: "Services", path: "/services" }]} />
      </div>
      <ServicesSection headingAs="h1" />
      <div className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-black/10 bg-[#080d1a] p-8 text-white">
          <h2 className="font-[var(--font-serif)] text-3xl tracking-tight">
            Scope a project with us
          </h2>
          <p className="mt-3 max-w-2xl text-white/75">
            Tell us the dosage form, development stage and target market. We will propose a
            scope and deliverables. See the{" "}
            <Link href="/dosage-forms" className="text-[#00c4b4] hover:underline">
              dosage forms we develop
            </Link>{" "}
            or read our{" "}
            <Link href="/blog" className="text-[#00c4b4] hover:underline">
              development guides
            </Link>
            .
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/rfq" className="button is-primary inline-flex">
              Request a Quote
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-11 items-center rounded-full border border-white/40 px-5 text-sm font-medium hover:bg-white/10"
            >
              Contact us
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
