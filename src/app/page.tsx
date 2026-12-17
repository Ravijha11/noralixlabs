import type { Metadata } from "next";

import { HomePage } from "@/components/home/HomePage";
import { SiteFrame } from "@/components/site/frame";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Pharmaceutical Product Development, India | Noralix Labs",
  absoluteTitle: true,
  description:
    "Formulation development, analytical method validation (ICH Q2(R2)), ICH stability studies and CTD Module 3 support for small and mid-size pharma companies.",
  path: "/",
  ogHeadline: "Pharmaceutical product development for generic pharma",
});

export default function Home() {
  return (
    <SiteFrame joined>
      <HomePage />
    </SiteFrame>
  );
}
