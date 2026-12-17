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
  /** The direct answer, in two sentences, shown above the guide. Technical text: a scientist approves it. */
  answer: string;
  /** Three or four statements taken from the guide, shown in the "Key points" box. */
  keyPoints: string[];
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
      answer:
        "ICH Q1A(R2) is the core ICH guideline for stability testing of new drug substances and new drug products. A stability programme stores the product in its pack at the long-term condition of the target markets and at an accelerated condition, and the data supports the shelf life and the storage statement.",
      keyPoints: [
        "The long-term condition follows the climatic zone of the markets you file in: 25 °C/60% RH, 30 °C/65% RH or 30 °C/75% RH.",
        "For products stored at room temperature, accelerated testing is 6 months at 40 °C/75% RH.",
        "At submission, ICH Q1A(R2) normally expects at least 12 months of long-term data on three primary batches.",
        "Stability data is only as credible as the methods used, so the methods should be stability-indicating.",
      ],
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
      answer:
        "The CTD is the internationally harmonised structure for a regulatory submission, in five modules. eCTD is the electronic form of the same structure, with an XML backbone and lifecycle operations that track changes from one sequence to the next.",
      keyPoints: [
        "The module headings are the same in both formats. What changes is how the content is managed and updated.",
        "Lifecycle management is the biggest difference: an eCTD is sent as numbered sequences, starting with 0000.",
        "eCTD submissions are validated against technical rules, and failing validation can lead to technical rejection or delay.",
        "If eCTD is required or likely, design for it from the first day.",
      ],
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
      answer:
        "Tablet formulation development is a structured process: define the target product profile, study the API, select the excipients and choose the manufacturing route, then optimise, test stability and transfer. Each decision is tied to the quality attributes the tablet must meet.",
      keyPoints: [
        "Define the critical quality attributes, and the process parameters that control them, before optimisation starts.",
        "Development starts with the API: solubility, solid state, particle size and hygroscopicity.",
        "The process route is a core decision: direct compression, wet granulation or dry granulation.",
        "If you cannot trace a quality attribute back to the variables that control it, scale-up becomes guesswork.",
      ],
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
      answer:
        "Choose a development partner by the evidence it will produce, not only by its timeline and price. Seven questions, on stability, methods, data integrity, dosage-form experience, packaging, dossier-ready reports and change control, show whether its work will hold up in regulatory review.",
      keyPoints: [
        "Ask to see stability protocols and trend summaries aligned to ICH Q1A(R2).",
        "Ask whether the methods are stability-indicating and validated to ICH Q2(R2).",
        "Ask how raw data, calculations and reports are controlled.",
        "Vague answers about ICH expectations are a red flag.",
      ],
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
      answer:
        "Analytical method validation follows ICH Q2(R2), read together with ICH Q14 on analytical procedure development. You select the validation characteristics by the method's intended use, then show with traceable data that the method is fit for that purpose across its reportable range.",
      keyPoints: [
        "Q2(R2) replaced Q2(R1) when ICH adopted it on 1 November 2023. In the EU it took effect on 14 June 2024.",
        "Document the intended use and the method category before any experiment.",
        "For stability-indicating methods, show that degradation products are separated from the main peak.",
        "Robustness is normally studied during development under ICH Q14, and validation refers to that evidence.",
      ],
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
      answer:
        "Pharmaceutical technology transfer is the controlled handover of product and process knowledge from development to manufacturing. A product is transfer-ready when the receiving site can reproduce its quality with controlled variability.",
      keyPoints: [
        "Most transfers move through six stages, from planning and gap assessment to the transfer report.",
        "Transfer needs a clear control strategy and a package of documentation and training.",
        "The receiving laboratory must show it can run each method with equivalent results.",
        "If the process works only because an experienced developer knows what to do, it is not transfer-ready.",
      ],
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
      answer:
        "A CDMO (contract development and manufacturing organisation) develops a medicine for a client and then manufactures it; a CRO runs research, most often clinical studies; and a CMO manufactures a product that has already been developed. A development-only partner does the formulation, analytical, stability and dossier work, then transfers the product to a site that manufactures it.",
      keyPoints: [
        "A CDMO covers the work from formulation and analytical development through scale-up to clinical or commercial batches.",
        "With a CDMO the process is built around that CDMO's equipment and site, which matters if you later move the product.",
        "The labels overlap in practice, so ask each provider what it does in-house and what it subcontracts.",
        "Noralix Labs is a development partner, not a CDMO: we do not manufacture commercial batches.",
      ],
      service: { label: "Technology transfer services", href: "/services/technology-transfer" },
      related: ["how-to-choose-pharmaceutical-cro", "pharmaceutical-technology-transfer-guide"],
    },
  },
].sort((a, b) => (a.meta.date < b.meta.date ? 1 : -1));

export function getPostMetaBySlug(slug: string) {
  return blogPostIndex.find((p) => p.slug === slug) ?? null;
}
