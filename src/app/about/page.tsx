import type { Metadata } from "next";

import { AboutSection } from "@/components/landing/AboutSection";
import { WhyUsSection } from "@/components/landing/WhyUsSection";
import { Breadcrumbs } from "@/components/seo/StructuredData";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About Noralix Labs: Pharma Development, India",
  absoluteTitle: true,
  description:
    "Noralix Labs is a pharmaceutical product development company in India supporting small and mid-size generic pharma, from formulation to Module 3 documentation.",
  path: "/about",
  ogHeadline: "About Noralix Labs",
});

export default function AboutPage() {
  return (
    <div className="pt-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <Breadcrumbs crumbs={[{ name: "About", path: "/about" }]} />
      </div>
      <AboutSection headingAs="h1" />
      <div className="border-t border-black/10">
        <WhyUsSection />
      </div>
    </div>
  );
}
