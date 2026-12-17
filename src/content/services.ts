/**
 * Dedicated service pages (/services/[slug]).
 *
 * Every statement here must be allowed by docs/website/NORALIX_CONTENT_AND_CLAIMS_REGISTER.md
 * (rows G1–G14). Do not add equipment, certifications, client names, timelines, response times
 * or "in-house" claims until the register marks them Verified.
 */

export type ServiceFaq = { q: string; a: string };

export type ServicePage = {
  slug: string;
  /** Short name used in breadcrumbs, cards and links. */
  name: string;
  /** <title> without the " | Noralix Labs" suffix. Keep ≤ 50 characters. */
  title: string;
  /** Meta description. Keep ≤ 160 characters. */
  description: string;
  h1: string;
  /** When a company needs this service. General statements, no claims about us. */
  need: string;
  /** schema.org Service.serviceType */
  serviceType: string;
  lead: string;
  covers: { title: string; text: string }[];
  deliverables: string[];
  scopeNotes: string[];
  faqs: ServiceFaq[];
  guides: { href: string; label: string }[];
  /** The picture at the top of the page: a file set in public/redesign made by scripts/redesign/make-photo-stills.mjs. */
  photo?: { name: string; alt: string };
};

const NDA_STEP =
  "We sign a mutual confidentiality agreement before you share technical detail.";

export const processSteps = [
  NDA_STEP,
  "You share the product, development stage, target markets and the data you already have.",
  "We send a written proposal: scope, deliverables, and what we need from you.",
  "Work runs against an agreed protocol, with decisions and raw data recorded as the work is done.",
  "You receive the reports and documents listed in the proposal, ready for your site or dossier.",
];

export const servicePages: ServicePage[] = [
  {
    slug: "formulation-development",
    name: "Formulation development",
    title: "Formulation Development Services, India",
    description:
      "Pharmaceutical formulation development in India: prototype design, excipient screening, compatibility studies, scale-up strategy and development reports.",
    h1: "Pharmaceutical Formulation Development Services",
    need: "You have an API and a target product, but no formula your site can make at scale. Or you have a marketed product whose cost, process or supply has to change. Either way, the formula and the process must be chosen and written down so that production can repeat them and a regulator can follow them.",
    serviceType: "Pharmaceutical formulation development",
    photo: { name: "photo-service-formulation", alt: "Three glass dishes in a row: a white powder, white granules and three blue tablets." },
    lead: "We design and optimise formulations for generic and value-added medicines: prototype formulation, excipient selection, drug–excipient compatibility and a scale-up strategy, documented so that your manufacturing site and your regulator can follow every decision. We work with small and mid-size pharmaceutical companies, and single-product projects are welcome.",
    covers: [
      {
        title: "Pre-formulation review",
        text: "We review your API data (solubility, particle size, polymorphism, hygroscopicity) and what it means for the choice of dosage form and process.",
      },
      {
        title: "Prototype formulation and excipient screening",
        text: "Trial formulations for tablets, capsules, semi-solids, liquid orals, dry powders and sachets, with excipient grades chosen for function and supply.",
      },
      {
        title: "Drug–excipient compatibility",
        text: "Compatibility evaluation of candidate excipients with the API, so incompatibilities surface before stability batches are made.",
      },
      {
        title: "Process selection and granules or pellets",
        text: "Direct compression, wet or dry granulation, or pelletisation, chosen for blend uniformity, flow and compressibility. Ready-to-compress granules and pellets can be developed as a deliverable.",
      },
      {
        title: "Comparison with the reference product",
        text: "For generics, comparative dissolution profiles against the reference product, using a dissolution method developed to discriminate between formulations.",
      },
      {
        title: "Cost-reduction review of existing products",
        text: "Gap analysis of a marketed formulation for excipient substitution, process simplification and batch-size efficiencies, with the regulatory variation impact assessed before any change.",
      },
    ],
    deliverables: [
      "Formulation development report covering the options tried and why the final formula was chosen",
      "Drug–excipient compatibility summary",
      "Master formula and process description with critical process parameters identified",
      "Input for CTD section 3.2.P.2 (Pharmaceutical Development)",
      "Scale-up and transfer documentation for your manufacturing site",
    ],
    scopeNotes: [
      "Injectable projects cover formulation and analytical development only. We do not offer sterile manufacturing.",
      "We do not manufacture commercial batches, and we do not run clinical or BA/BE studies.",
    ],
    faqs: [
      {
        q: "What do you need from us to start a formulation project?",
        a: "The API and its source (with CoA and any DMF information you have), the reference product for a generic, the target markets, the intended batch size and any development data you already hold. We sign a confidentiality agreement before you share technical detail.",
      },
      {
        q: "Can you rework an existing formulation to reduce cost?",
        a: "Yes. We review the current formula and process for substitution and simplification options, and assess the regulatory variation each change would trigger before recommending it.",
      },
      {
        q: "Why do target markets matter at the formulation stage?",
        a: "The climatic zones and regulatory formats of your markets affect excipient choice, packaging and the stability conditions the product must pass. Deciding them early avoids reformulation later.",
      },
    ],
    guides: [
      { href: "/blog/tablet-formulation-development-process", label: "Tablet formulation development process" },
      { href: "/blog/how-to-choose-pharmaceutical-cro", label: "How to choose a development partner" },
    ],
  },
  {
    slug: "analytical-method-development-validation",
    name: "Analytical method development & validation",
    title: "Analytical Method Development & Validation",
    description:
      "Analytical method development and validation services aligned to ICH Q2(R2) and Q14: HPLC assay, related substances, dissolution and method transfer.",
    h1: "Analytical Method Development and Validation Services",
    need: "Every result in your specification, your stability study and your dossier depends on a method. A regulator expects each method to be validated for its purpose, and a pharmacopoeial method to be verified for your product. You need this work when a product is new, when a method changes, or when testing moves to another laboratory.",
    serviceType: "Analytical method development and validation",
    photo: { name: "photo-service-analytical", alt: "Seven small glass vials with blue caps, half filled with a clear liquid. One stands apart from the row." },
    lead: "We develop and validate analytical procedures for drug products (assay, related substances, dissolution and content uniformity) aligned to ICH Q2(R2) and ICH Q14. Each method is developed to be fit for its purpose, validated against acceptance criteria fixed before testing starts, and documented so your QC laboratory can take it over.",
    covers: [
      {
        title: "HPLC method development",
        text: "Assay and related-substances methods, with system suitability criteria set from development data rather than copied from a template.",
      },
      {
        title: "Stability-indicating methods",
        text: "Forced degradation studies to show the method separates the API from its degradation products, so it can be used for stability testing.",
      },
      {
        title: "Dissolution method development",
        text: "Media, apparatus and speed chosen so the method can detect meaningful formulation and process changes, with profile comparison where needed.",
      },
      {
        title: "Validation to ICH Q2(R2)",
        text: "Specificity, range (including linearity and, for impurities, detection and quantitation limits), accuracy and precision, with robustness studied during development as ICH Q14 recommends.",
      },
      {
        title: "Verification of compendial methods",
        text: "Evidence that a pharmacopoeial method works for your product under the conditions of use in your laboratory.",
      },
      {
        title: "Method transfer packages",
        text: "Transfer protocols and reports so a receiving laboratory can show it runs the validated method with equivalent results.",
      },
    ],
    deliverables: [
      "Method development report",
      "Validation protocol with predefined acceptance criteria",
      "Validation report traceable to raw data",
      "Analytical procedure written for routine QC use",
      "Method transfer protocol and report, where in scope",
    ],
    scopeNotes: [
      "Bioanalytical methods for BA/BE studies are outside our scope, because we do not run clinical or BA/BE studies.",
    ],
    faqs: [
      {
        q: "How many batches or determinations does method validation need?",
        a: "ICH Q2(R2) does not set a batch count. It sets minimum determinations: for accuracy, at least 9 across at least 3 concentration levels covering the reportable range; for repeatability, at least 9 across the range or at least 6 at 100% of the test concentration. Samples should represent the product the method will test.",
      },
      {
        q: "What is the difference between validation, verification and transfer?",
        a: "Validation shows a new or non-compendial method is fit for its intended purpose. Verification shows a compendial method works for your product in your laboratory. Transfer shows a second laboratory can run an already validated method with equivalent results.",
      },
      {
        q: "Do you still validate to ICH Q2(R1)?",
        a: "No. ICH Q2(R2) and ICH Q14 were adopted together in November 2023 and replaced Q2(R1); in the EU they took effect on 14 June 2024. New validations follow Q2(R2).",
      },
    ],
    guides: [
      { href: "/blog/analytical-method-validation-ich-q2", label: "Analytical method validation parameters (ICH Q2(R2))" },
      { href: "/blog/hplc-method-development-steps", label: "HPLC method development steps" },
      { href: "/blog/analytical-method-validation-vs-verification-vs-transfer", label: "Method validation, verification or transfer: which one you need" },
      { href: "/blog/forced-degradation-studies-guide", label: "Forced degradation studies guide" },
      { href: "/blog/dissolution-method-development", label: "Dissolution method development guide" },
      { href: "/blog/ich-q1a-stability-studies-guide", label: "ICH stability studies guide" },
    ],
  },
  {
    slug: "stability-studies",
    name: "Stability studies",
    title: "Pharmaceutical Stability Study Services",
    description:
      "ICH stability study design, coordination and reporting: long-term, intermediate, accelerated and photostability conditions chosen for your target markets.",
    h1: "Pharmaceutical stability study services (ICH Q1)",
    need: "A shelf life has to be supported by data from the product in its market pack, stored at the conditions of the countries you file in. You need a study when you develop a new product, change a formula, a process or a pack, or enter a market in a different climatic zone.",
    serviceType: "Pharmaceutical stability studies",
    photo: { name: "photo-service-stability", alt: "A blister strip of ten blue tablets, a white plastic bottle and three tablets in a glass dish." },
    lead: "We design stability programmes to the ICH stability guideline your target authority applies: ICH Q1 (2026), or ICH Q1A(R2) and Q1B where they are still in force. We coordinate storage and testing, and report the data with a shelf-life assessment. Conditions are chosen for the climatic zones of your target markets: for hot and very humid markets (zone IVb), this means long-term data at 30 °C/75% RH.",
    covers: [
      {
        title: "Protocol design",
        text: "Batches, packs, storage conditions, time points and tests defined in a protocol you approve before samples are placed.",
      },
      {
        title: "Long-term, intermediate and accelerated conditions",
        text: "25 °C/60% RH, 30 °C/65% RH, 30 °C/75% RH and 40 °C/75% RH, selected for the markets you plan to file in.",
      },
      {
        title: "Photostability",
        text: "Photostability testing designed to ICH Q1 section 8 (formerly ICH Q1B), to decide whether the product or its packaging needs light protection.",
      },
      {
        title: "Stability-indicating methods",
        text: "Testing uses methods shown to separate the API from its degradation products. See our analytical method validation service.",
      },
      {
        title: "Packaging choices",
        text: "Pack selection and compatibility evaluation, so the packs on stability are the packs you will market.",
      },
      {
        title: "Data evaluation and shelf life",
        text: "Trend evaluation of each attribute, a proposed shelf life and the storage statement for the label.",
      },
    ],
    deliverables: [
      "Stability protocol",
      "Pull schedule and test plan",
      "Data summaries at each time point",
      "Stability report with trend evaluation, proposed shelf life and storage statement",
      "Input for CTD section 3.2.P.8 (Stability)",
    ],
    scopeNotes: [
      "Where samples are stored and tested is set out in the proposal, before the study starts.",
      "ICH Q1 was adopted by ICH on 17 November 2026 and replaces ICH Q1A to Q1F and Q5C. Each regulator brings it into force on its own schedule, so check which version your target authority applies.",
    ],
    faqs: [
      {
        q: "Which long-term condition does my product need?",
        a: "It depends on the climatic zones of your markets. ICH Q1 lists 25 °C/60% RH for zones I and II, with 30 °C/65% RH or 30 °C/75% RH as another choice; 30 °C/35% RH, 30 °C/65% RH or 30 °C/75% RH for zone III; 30 °C/65% RH or 30 °C/75% RH for zone IVa; and 30 °C/75% RH for zone IVb. Data at 30 °C/75% RH can support all the zones, as long as the product stays within its limits at that condition and the labelling meets regional requirements.",
      },
      {
        q: "How long do accelerated stability studies run?",
        a: "For products stored at room temperature, ICH Q1 recommends 6 months at 40 °C/75% RH, with at least three time points including the start and the end (for example 0, 3 and 6 months).",
      },
      {
        q: "What happens if the accelerated study shows a significant change?",
        a: "When the long-term condition is 25 °C/60% RH, ICH Q1 calls for testing at the intermediate condition (30 °C/65% RH or 30 °C/75% RH), with at least four time points. When the long-term condition is already 30 °C/65% RH or 30 °C/75% RH, there is no intermediate condition.",
      },
      {
        q: "How much stability data is needed at submission?",
        a: "Under ICH Q1, it depends on the type of submission. For a new synthetic chemical entity: 12 months of long-term and 6 months of accelerated data on three primary batches. For an existing drug substance filed as an abbreviated or abridged submission, such as a generic: 6 months of long-term and 6 months of accelerated data on three primary batches. Regional requirements can differ, and reviewers may ask for more long-term data.",
      },
    ],
    guides: [
      { href: "/blog/ich-q1a-stability-studies-guide", label: "ICH stability studies: types, conditions and zones" },
      { href: "/blog/accelerated-vs-long-term-stability", label: "Accelerated vs long-term stability: how much shelf life the data supports" },
      { href: "/blog/analytical-method-validation-ich-q2", label: "Analytical method validation parameters" },
    ],
  },
  {
    slug: "dossier-preparation",
    name: "CTD dossier preparation",
    title: "CTD Dossier Preparation Services (Module 3)",
    description:
      "CTD Module 3 dossier preparation: quality documentation authored from your development, manufacturing and stability data, in your authority's format.",
    h1: "CTD Dossier Preparation Services: Module 3 Quality Documentation",
    need: "You hold development, manufacturing and stability data, and an authority wants it in CTD format. Reports written for internal use rarely follow the Module 3 headings, and gaps often show only when the sections are written.",
    serviceType: "Pharmaceutical dossier preparation",
    photo: { name: "photo-service-dossier", alt: "A thick bound document with five coloured index tabs and a blue tablet resting on its cover." },
    lead: "We prepare CTD-format quality documentation (Module 3) from your development, manufacturing and stability data, and support compilation of the dossier in the format your target authority requires. The aim is a quality section in which every claim is backed by a report you hold.",
    covers: [
      {
        title: "Gap assessment",
        text: "We map the data you already have against the Module 3 headings and list what is missing and who needs to supply it.",
      },
      {
        title: "Drug product sections (3.2.P)",
        text: "Description and composition, pharmaceutical development, manufacture, control of excipients, control of the drug product, reference standards, container closure system and stability.",
      },
      {
        title: "Drug substance information (3.2.S)",
        text: "Compilation of the drug substance section from the API manufacturer's information, including DMF or open-part data where available.",
      },
      {
        title: "Regional formats",
        text: "Support for compiling the quality documentation in the format your target authority requires, for example CTD, or ACTD for ASEAN markets.",
      },
      {
        title: "Consistency checks",
        text: "Cross-checks so that specifications, methods, batch data and stability results agree across every section.",
      },
    ],
    deliverables: [
      "Gap assessment report with a list of missing data",
      "Drafted Module 3 sections in editable form",
      "Cross-reference table linking each section to its source report",
    ],
    scopeNotes: [
      "Tell us the target authority and submission format at the start. The proposal states which sections we author and which you supply.",
    ],
    faqs: [
      {
        q: "What does CTD Module 3 contain?",
        a: "Module 3 is the quality section of the Common Technical Document (ICH M4Q). It covers the drug substance (3.2.S), the drug product (3.2.P), appendices (3.2.A), regional information (3.2.R) and literature references (3.3).",
      },
      {
        q: "What is the difference between CTD and eCTD?",
        a: "The CTD defines how the dossier content is organised. The eCTD is the electronic format used to submit that content to authorities that require it. Our CTD vs eCTD guide explains the difference in detail.",
      },
      {
        q: "What do you need from us to prepare Module 3?",
        a: "The development report, batch manufacturing records, specifications, analytical method validation reports, stability data, API information (DMF, CEP or open part) and excipient and packaging specifications. A gap assessment shows what else is needed.",
      },
    ],
    guides: [
      { href: "/blog/ctd-vs-ectd-dossier-guide", label: "CTD vs eCTD dossier guide" },
      { href: "/blog/ich-q1a-stability-studies-guide", label: "ICH stability studies guide" },
    ],
  },
  {
    slug: "technology-transfer",
    name: "Technology transfer",
    title: "Pharmaceutical Technology Transfer Services",
    description:
      "Technology transfer documentation for pharmaceutical products: transfer protocol, process description, analytical method transfer and transfer report.",
    h1: "Pharmaceutical Technology Transfer Services",
    need: "A product developed in one place must be made and tested in another. The receiving site needs more than a formula: it needs the process, its limits, the test methods and the reasons behind them. Without these, the problems appear in the first batches at the new site.",
    serviceType: "Pharmaceutical technology transfer",
    photo: { name: "photo-service-transfer", alt: "One blue tablet on the left and twenty identical blue tablets in rows on the right." },
    lead: "We prepare the documentation that lets a receiving site make and test your product the way it was developed: the transfer protocol, the process description with its critical parameters, analytical method transfer and the transfer report.",
    covers: [
      {
        title: "Transfer protocol",
        text: "Scope, responsibilities of the sending and receiving units, and acceptance criteria agreed before work starts.",
      },
      {
        title: "Process knowledge package",
        text: "Master formula, process description, critical process parameters, in-process controls and the development history behind them.",
      },
      {
        title: "Materials and specifications",
        text: "Bill of materials and specifications for the API, excipients and packaging, with supplier information and vendor qualification support.",
      },
      {
        title: "Analytical method transfer",
        text: "Transfer protocols and reports for each method, so the receiving laboratory can show equivalent results before product batches are released.",
      },
      {
        title: "Risk and gap assessment",
        text: "Equipment, scale and material differences between sites, assessed with the controls needed to manage them.",
      },
      {
        title: "Transfer report",
        text: "A report comparing results with the acceptance criteria and recording any deviations and their resolution.",
      },
    ],
    deliverables: [
      "Technology transfer protocol",
      "Process knowledge package for the receiving site",
      "Analytical method transfer protocols and reports",
      "Risk and gap assessment",
      "Technology transfer report",
    ],
    scopeNotes: [
      "The proposal sets out which documents we prepare and what support we give during trial and exhibit batches at the receiving site.",
      "We do not manufacture commercial batches.",
    ],
    faqs: [
      {
        q: "What are the stages of technology transfer?",
        a: "Planning and gap assessment; transfer of process knowledge and documents; analytical method transfer; trial and scale-up batches at the receiving site; exhibit or validation batches; and a transfer report that closes the project.",
      },
      {
        q: "Why should analytical methods be transferred first?",
        a: "The receiving site needs validated, transferred methods to release and assess its own batches. If methods are transferred late, batch results cannot be trusted or compared with development data.",
      },
      {
        q: "What usually causes a transfer to fail?",
        a: "Incomplete process knowledge, equipment differences between sites, a change of raw material source and methods that were never formally transferred. The gap assessment is designed to find these early.",
      },
    ],
    guides: [
      { href: "/blog/pharmaceutical-technology-transfer-guide", label: "Technology transfer in the pharmaceutical industry" },
      { href: "/blog/analytical-method-validation-vs-verification-vs-transfer", label: "Analytical method transfer, validation and verification" },
      { href: "/blog/tablet-formulation-development-process", label: "Tablet formulation development process" },
      { href: "/blog/cdmo-services-explained", label: "CDMO, CRO, CMO or development partner: which one you need" },
    ],
  },
];

export function getServicePage(slug: string) {
  return servicePages.find((s) => s.slug === slug);
}

export const servicePagePath = (slug: string) => `/services/${slug}`;
