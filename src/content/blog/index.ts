export type BlogPostMeta = {
  /** Short SEO title (≤50 chars; the layout appends " | Noralix Labs"). */
  title: string;
  /** Visible H1 on the article page. */
  h1: string;
  /** Meta description (≤155 chars). */
  excerpt: string;
  date: string; // ISO date, first published
  updated?: string; // ISO date, last substantive update
  keyword: string;
  /** The service page this article supports. */
  service: { label: string; href: string };
  /** Related article slugs for internal linking. */
  related: string[];
};

export type BlogPostIndexEntry = {
  slug: string;
  meta: BlogPostMeta;
};

export const blogPostIndex: BlogPostIndexEntry[] = [
  {
    slug: "ich-q1a-stability-studies-guide",
    meta: {
      title: "ICH Q1A(R2) Stability Studies Guide",
      h1: "ICH Q1A(R2) Stability Studies: A Practical Guide for Pharmaceutical Companies",
      excerpt:
        "ICH stability studies explained: types of stability studies, storage conditions by climatic zone, CTD data expectations and common pitfalls.",
      date: "2026-04-24",
      updated: "2026-12-11",
      keyword: "stability studies ICH guidelines",
      service: { label: "Stability study services", href: "/services/stability-studies" },
      related: ["analytical-method-validation-ich-q2", "ctd-vs-ectd-dossier-guide"],
    },
  },
  {
    slug: "ctd-vs-ectd-dossier-guide",
    meta: {
      title: "CTD vs eCTD Dossier Format Explained",
      h1: "CTD vs eCTD Dossier: Which Format Does Your Regulatory Filing Need?",
      excerpt:
        "The practical difference between CTD and eCTD dossier formats, what regulators expect, and how to plan dossier preparation without rework across regions.",
      date: "2026-04-18",
      updated: "2026-12-11",
      keyword: "CTD eCTD dossier preparation",
      service: { label: "CTD dossier preparation", href: "/services/dossier-preparation" },
      related: ["ich-q1a-stability-studies-guide", "pharmaceutical-technology-transfer-guide"],
    },
  },
  {
    slug: "tablet-formulation-development-process",
    meta: {
      title: "Tablet Formulation Development Process",
      h1: "Tablet Formulation Development: Step-by-Step Process Guide",
      excerpt:
        "Tablet formulation development step by step: preformulation, excipient selection, granulation, compression, dissolution, stability and transfer documentation.",
      date: "2026-04-12",
      updated: "2026-12-11",
      keyword: "tablet formulation development",
      service: { label: "Formulation development services", href: "/services/formulation-development" },
      related: ["pharmaceutical-technology-transfer-guide", "analytical-method-validation-ich-q2"],
    },
  },
  {
    slug: "how-to-choose-pharmaceutical-cro",
    meta: {
      title: "Choosing a Pharmaceutical CRO: 7 Questions",
      h1: "How to Choose a Pharmaceutical CRO: 7 Critical Questions to Ask",
      excerpt:
        "Seven questions to ask before selecting a pharmaceutical development CRO in India: ICH alignment, data integrity, method validation, stability and dossiers.",
      date: "2026-04-06",
      updated: "2026-12-11",
      keyword: "pharmaceutical CRO India",
      service: { label: "Our development services", href: "/services" },
      related: ["cdmo-services-explained", "analytical-method-validation-ich-q2"],
    },
  },
  {
    slug: "analytical-method-validation-ich-q2",
    meta: {
      title: "Analytical Method Validation Parameters, Q2(R2)",
      h1: "Analytical Method Validation under ICH Q2(R2) and Q14: Parameters, Protocol and Checklist",
      excerpt:
        "Analytical method validation parameters under ICH Q2(R2) and Q14: what changed from Q2(R1), what to validate, the protocol and acceptance criteria.",
      date: "2026-03-30",
      updated: "2026-12-11",
      keyword: "analytical method validation parameters",
      service: {
        label: "Analytical method development & validation",
        href: "/services/analytical-method-development-validation",
      },
      related: ["ich-q1a-stability-studies-guide", "how-to-choose-pharmaceutical-cro"],
    },
  },
  {
    slug: "pharmaceutical-technology-transfer-guide",
    meta: {
      title: "Technology Transfer in the Pharmaceutical Industry",
      h1: "Technology Transfer in the Pharmaceutical Industry: Process, Stages and Documents",
      excerpt:
        "Technology transfer in the pharmaceutical industry: why it matters, its stages, the documents to prepare and how to reach commercial scale with fewer surprises.",
      date: "2026-03-22",
      updated: "2026-12-11",
      keyword: "technology transfer in pharmaceutical industry",
      service: { label: "Technology transfer services", href: "/services/technology-transfer" },
      related: ["tablet-formulation-development-process", "ctd-vs-ectd-dossier-guide"],
    },
  },
  {
    slug: "cdmo-services-explained",
    meta: {
      title: "CDMO Services Explained: CDMO vs CRO vs CMO",
      h1: "CDMO Services Explained: How a CDMO Differs from a CRO, a CMO and a Development Partner",
      excerpt:
        "What CDMO services include, how a CDMO differs from a CRO, a CMO and a development-only partner, and how to choose the right model for your product.",
      date: "2026-12-11",
      updated: "2026-12-11",
      keyword: "cdmo services",
      service: { label: "Technology transfer services", href: "/services/technology-transfer" },
      related: ["how-to-choose-pharmaceutical-cro", "pharmaceutical-technology-transfer-guide"],
    },
  },
].sort((a, b) => (a.meta.date < b.meta.date ? 1 : -1));

export function getPostMetaBySlug(slug: string) {
  return blogPostIndex.find((p) => p.slug === slug) ?? null;
}
