import type { Metadata } from "next";

import { ExpertisePageContent } from "@/components/expertise/ExpertisePageContent";
import { Breadcrumbs } from "@/components/seo/StructuredData";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Dosage Form Development Services",
  description:
    "Formulation and analytical development for tablets, capsules, injectables, semi-solids, liquid orals, powders and sachets, with transfer-ready documentation.",
  path: "/dosage-forms",
  ogHeadline: "Dosage form development: tablets to injectables",
});

export default function DosageFormsPage() {
  return (
    <div className="pt-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <Breadcrumbs crumbs={[{ name: "Dosage forms", path: "/dosage-forms" }]} />
      </div>
      <ExpertisePageContent />
    </div>
  );
}
