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
      title: "ICH Q1 Stability Studies Guide (2026)",
      h1: "ICH Q1 stability studies: a practical guide to the 2026 guideline that replaced Q1A(R2)",
      excerpt:
        "ICH stability studies explained: types of stability studies, storage conditions by climatic zone, CTD data expectations and common pitfalls.",
      date: "2026-04-24",
      updated: "2026-12-17",
      keyword: "stability studies ICH guidelines",
      answer:
        "ICH Q1, adopted on 17 November 2026, is the ICH guideline for stability testing; it replaces ICH Q1A(R2) and the rest of the Q1 series, and each regulator brings it into force on its own schedule. A stability programme stores the product in its pack at the long-term condition of the target markets and at an accelerated condition, and the data supports the shelf life and the storage statement.",
      keyPoints: [
        "The long-term condition follows the climatic zone of the markets you file in: 25 °C/60% RH, 30 °C/65% RH or 30 °C/75% RH.",
        "For products stored at room temperature, accelerated testing is 6 months at 40 °C/75% RH.",
        "At submission, for synthetic products, ICH Q1 asks for 12 months of long-term data for a new chemical entity and 6 months for an abbreviated submission such as a generic, each with 6 months of accelerated data on three primary batches.",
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
      updated: "2026-12-17",
      keyword: "pharmaceutical CRO India",
      answer:
        "Choose a development partner by the evidence it will produce, not only by its timeline and price. Seven questions, on stability, methods, data integrity, dosage-form experience, packaging, dossier-ready reports and change control, show whether its work will hold up in regulatory review.",
      keyPoints: [
        "Ask to see stability protocols and trend summaries aligned to ICH Q1.",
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
  {
    slug: "forced-degradation-studies-guide",
    meta: {
      title: "Forced Degradation Studies: A Practical Guide",
      h1: "Forced degradation studies: conditions, design and what to put in the dossier",
      excerpt:
        "What forced degradation studies are for, which conditions ICH Q1 asks for, how far to degrade the sample, and a checklist of evidence for the dossier.",
      date: "2026-12-17",
      keyword: "forced degradation studies",
      answer:
        "A forced degradation study breaks down a drug substance or a drug product on purpose, with heat, humidity, acid and base, oxidation and light, to find out how it degrades. The degraded samples are then used to show that the analytical method is stability-indicating, which means it can measure the drug separately from its degradation products.",
      keyPoints: [
        "For a synthetic product, ICH Q1 recommends one batch of the drug substance and one batch of the exposed drug product.",
        "ICH Q1 does not set a target for how much to degrade. WHO guidance describes a small extent, typically 10–30% loss of the drug substance.",
        "If extensive decomposition occurs, limit the exposure and end the study.",
        "The results are not part of the formal stability study, but they support the method validation in the dossier.",
      ],
      service: { label: "Analytical method development and validation", href: "/services/analytical-method-development-validation" },
      related: ["analytical-method-validation-ich-q2", "ich-q1a-stability-studies-guide"],
    },
  },
  {
    slug: "analytical-method-validation-vs-verification-vs-transfer",
    meta: {
      title: "Method Validation vs Verification vs Transfer",
      h1: "Analytical method validation vs verification vs transfer: which one do you need?",
      excerpt:
        "Validation, verification and transfer of analytical methods compared: when each one applies, what to test, who does what, and what the report must show.",
      date: "2026-12-17",
      keyword: "method validation vs verification",
      answer:
        "Validation shows that a new analytical method is fit for its purpose; verification shows that a pharmacopoeial or already validated method works for your product in your laboratory. Transfer shows that a second laboratory gets equivalent results with a method that has already been validated.",
      keyPoints: [
        "A method you developed yourself needs validation. A pharmacopoeial method needs verification, under the actual conditions of use.",
        "Verification is a partial validation. For an assay or impurity method on a finished product, show that the placebo does not interfere.",
        "Transfer normally compares the results of two laboratories against limits fixed in a protocol before testing starts.",
        "Finish the transfer before the receiving laboratory tests stability or process validation samples for the dossier.",
      ],
      service: { label: "Analytical method development and validation", href: "/services/analytical-method-development-validation" },
      related: ["analytical-method-validation-ich-q2", "forced-degradation-studies-guide", "pharmaceutical-technology-transfer-guide"],
    },
  },
  {
    slug: "accelerated-vs-long-term-stability",
    meta: {
      title: "Accelerated vs Long-Term Stability Studies",
      h1: "Accelerated vs long-term stability studies: conditions, data and shelf life",
      excerpt:
        "Accelerated stability studies compared with long-term ones under ICH Q1 (2026): conditions, time points, and how much shelf life the data can support.",
      date: "2026-12-17",
      keyword: "accelerated stability studies",
      answer:
        "An accelerated stability study stores the product at a harsher condition, 40 °C/75% RH for 6 months for a product kept at room temperature, to show quickly how it changes. A long-term study stores it at the condition of the market, such as 25 °C/60% RH or 30 °C/75% RH, for the whole shelf life, and it is the main evidence for that shelf life.",
      keyPoints: [
        "Accelerated data supports the shelf life. It does not replace long-term data.",
        "For a synthetic product, ICH Q1 asks for 6 months of each on three primary batches in an abbreviated submission, such as a generic. For a new chemical entity it asks for 12 months of long-term data.",
        "For a synthetic product stored at room temperature, the best case is a shelf life of twice the long-term data, and not more than 12 months beyond it. It needs no significant change at the accelerated condition, and either little change over time or a statistical analysis.",
        "With a significant change at the accelerated condition, the limits are tighter, or extrapolation is generally not appropriate.",
      ],
      service: { label: "Stability study services", href: "/services/stability-studies" },
      related: ["ich-q1a-stability-studies-guide", "forced-degradation-studies-guide"],
    },
  },
  {
    slug: "dissolution-method-development",
    meta: {
      title: "Dissolution Method Development: A Guide",
      h1: "Dissolution method development for tablets and capsules: conditions, discrimination and limits",
      excerpt:
        "How to develop a dissolution method for tablets and capsules: starting conditions from FDA, EMA and ICH, proving it can discriminate, and setting Q.",
      date: "2026-12-17",
      keyword: "dissolution method development",
      answer:
        "Dissolution method development is the work of choosing the medium, apparatus, speed and sampling times that show how fast a tablet or capsule releases its drug. A good method gives repeatable results and can also tell a good batch from one that is different in a way that matters.",
      keyPoints: [
        "Start with mild conditions: the paddle at 50 rpm or the basket at 100 rpm, in a water-based medium within pH 1.2 to 6.8.",
        "For a generic, look first for an official test: the pharmacopoeia, then the public method of the reference product.",
        "Show that the method discriminates by testing batches with deliberate, meaningful changes.",
        "EMA recommends setting Q from the mean result of 12 units of the biobatch, minus 10%.",
      ],
      service: { label: "Analytical method development and validation", href: "/services/analytical-method-development-validation" },
      related: ["tablet-formulation-development-process", "analytical-method-validation-ich-q2"],
    },
  },
  {
    slug: "hplc-method-development-steps",
    meta: {
      title: "HPLC Method Development Steps",
      h1: "HPLC method development steps: from the first injection to a method ready for validation",
      excerpt:
        "HPLC method development in nine steps: what to record at each one for ICH Q14, a robustness plan, system suitability and a ready-to-validate checklist.",
      date: "2026-12-17",
      keyword: "hplc method development steps",
      answer:
        "HPLC method development has nine steps: define what the method must measure, study the molecule, choose the detector, choose the column and mobile phase, optimise the separation, develop the sample preparation, challenge the method with degraded samples, test its robustness, and set the system suitability limits. The method is ready for validation when it separates everything that matters and small changes in the conditions do not change the result.",
      keyPoints: [
        "Write down what the method must measure, and at what level, before the first injection.",
        "Test the method with degraded samples before validation, not after it.",
        "ICH Q14 places robustness in development. It does not normally have to be repeated in validation.",
        "ICH Q14 accepts a minimal approach. The enhanced approach is a choice.",
      ],
      service: { label: "Analytical method development and validation", href: "/services/analytical-method-development-validation" },
      related: ["analytical-method-validation-ich-q2", "forced-degradation-studies-guide", "analytical-method-validation-vs-verification-vs-transfer"],
    },
  },
].sort((a, b) => (a.meta.date < b.meta.date ? 1 : -1));

export function getPostMetaBySlug(slug: string) {
  return blogPostIndex.find((p) => p.slug === slug) ?? null;
}
