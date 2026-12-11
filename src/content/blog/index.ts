export type BlogPostMeta = {
  /** Short SEO title (≤45 chars; the layout appends " | Noralix Labs"). */
  title: string;
  /** Visible H1 on the article page. */
  h1: string;
  /** Meta description (≤155 chars). */
  excerpt: string;
  date: string; // ISO date, first published
  updated?: string; // ISO date, last substantive update
  keyword: string;
  /** The service this article supports (anchor on /services). */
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
        "ICH Q1A(R2) stability studies explained: study design, storage conditions by climatic zone, data expectations for CTD dossiers and common pitfalls.",
      date: "2026-04-24",
      updated: "2026-12-11",
      keyword: "ICH Q1A stability studies",
      service: { label: "Stability studies", href: "/services#stability-studies" },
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
      service: { label: "Dossier preparation", href: "/services#regulatory-dossiers" },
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
      service: { label: "Formulation development", href: "/services#formulation-development" },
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
      related: ["analytical-method-validation-ich-q2", "ich-q1a-stability-studies-guide"],
    },
  },
  {
    slug: "analytical-method-validation-ich-q2",
    meta: {
      title: "ICH Q2(R2) Method Validation Checklist",
      h1: "Analytical Method Validation under ICH Q2(R2) and Q14: A Practical Checklist",
      excerpt:
        "A practical ICH Q2(R2) and Q14 checklist: what changed from Q2(R1), which characteristics to validate, and how to justify acceptance criteria.",
      date: "2026-03-30",
      updated: "2026-12-11",
      keyword: "analytical method validation ICH Q2",
      service: {
        label: "Analytical method development & validation",
        href: "/services#analytical-methods",
      },
      related: ["ich-q1a-stability-studies-guide", "how-to-choose-pharmaceutical-cro"],
    },
  },
  {
    slug: "pharmaceutical-technology-transfer-guide",
    meta: {
      title: "Pharmaceutical Technology Transfer Guide",
      h1: "Pharmaceutical Technology Transfer: Process, Documentation & Best Practices",
      excerpt:
        "Pharmaceutical technology transfer explained: what to document, how to manage process knowledge and how to reach commercial scale with fewer deviations.",
      date: "2026-03-22",
      updated: "2026-12-11",
      keyword: "pharmaceutical technology transfer",
      service: { label: "Technology transfer support", href: "/services#regulatory-dossiers" },
      related: ["tablet-formulation-development-process", "ctd-vs-ectd-dossier-guide"],
    },
  },
].sort((a, b) => (a.meta.date < b.meta.date ? 1 : -1));

export function getPostMetaBySlug(slug: string) {
  return blogPostIndex.find((p) => p.slug === slug) ?? null;
}
