/*
 * "Where is your product today?" on the homepage.
 *
 * The six stages are the "Project stage" values of the quote form (RFQ_PROJECT_STAGES in src/lib/inquiries.ts),
 * so a visitor who picks one here arrives at the form with it already chosen.
 * Every line repeats approved service copy from src/content/services.ts. Nothing new is claimed.
 */

export type Stage = {
  /** Value sent with the quote form. */
  value: "concept" | "development" | "analytical" | "stability" | "tech_transfer" | "regulatory";
  /** Short label on the chooser. */
  label: string;
  /** The visitor's situation, in their words. */
  situation: string;
  youSend: string;
  weDo: string;
  youReceive: string;
  service: { href: string; label: string };
};

export const stages: Stage[] = [
  {
    value: "concept",
    label: "Early feasibility",
    situation: "We have an API and a target product, and no formulation yet.",
    youSend: "The API and its source, the reference product for a generic, and your target markets.",
    weDo: "Review your API data and what it means for the choice of dosage form and process.",
    youReceive: "A written proposal: scope, deliverables, and what we need from you.",
    service: { href: "/services/formulation-development", label: "Formulation development" },
  },
  {
    value: "development",
    label: "Formulation development",
    situation: "We need a formula and a process our site can make.",
    youSend: "The API with its CoA, the reference product, the intended batch size and any development data you already hold.",
    weDo: "Prototype formulations, excipient screening, drug–excipient compatibility and process selection.",
    youReceive: "A formulation development report, the master formula and the process description.",
    service: { href: "/services/formulation-development", label: "Formulation development" },
  },
  {
    value: "analytical",
    label: "Analytical methods",
    situation: "We need test methods developed, validated or transferred.",
    youSend: "The product, its specification and any methods you already use.",
    weDo: "Develop the methods, show they are stability-indicating, and validate them to ICH Q2(R2).",
    youReceive: "A method development report, a validation protocol and a validation report traceable to raw data.",
    service: { href: "/services/analytical-method-development-validation", label: "Analytical method development and validation" },
  },
  {
    value: "stability",
    label: "Stability studies",
    situation: "We have batches and need stability data for our markets.",
    youSend: "The batches and packs to be studied, your target markets and the methods to be used.",
    weDo: "Design the protocol, coordinate storage and testing, and evaluate the trends.",
    youReceive: "A stability protocol, data summaries at each time point and a report with a proposed shelf life.",
    service: { href: "/services/stability-studies", label: "Stability studies" },
  },
  {
    value: "tech_transfer",
    label: "Technology transfer",
    situation: "Development is done and the product must move to a manufacturing site.",
    youSend: "The development report, the master formula and details of the receiving site.",
    weDo: "Assess the differences between sites and prepare the transfer protocol and the method transfers.",
    youReceive: "A process knowledge package, method transfer reports and the technology transfer report.",
    service: { href: "/services/technology-transfer", label: "Technology transfer" },
  },
  {
    value: "regulatory",
    label: "Dossier",
    situation: "We have the data and need the quality section of the dossier.",
    youSend: "The development report, batch records, specifications, validation reports and stability data.",
    weDo: "Map your data against the Module 3 headings, list what is missing, and draft the sections.",
    youReceive: "A gap assessment, drafted Module 3 sections and a table linking each section to its source report.",
    service: { href: "/services/dossier-preparation", label: "CTD dossier preparation" },
  },
];

/** Labels for the "Project stage" field of the quote form. */
export const stageOptions = [
  { value: "concept", label: "Concept or early feasibility" },
  { value: "development", label: "Formulation development" },
  { value: "analytical", label: "Analytical method work" },
  { value: "stability", label: "Stability studies" },
  { value: "tech_transfer", label: "Technology transfer" },
  { value: "regulatory", label: "Dossier or regulatory support" },
];

/** Labels for the "Dosage form" field of the quote form. Values are RFQ_DOSAGE_FORMS. */
export const dosageFormOptions = [
  { value: "tablets", label: "Tablets" },
  { value: "capsules", label: "Capsules" },
  { value: "injectables", label: "Injectables" },
  { value: "semi_solids", label: "Semi-solids" },
  { value: "liquid_orals", label: "Liquid orals" },
  { value: "dry_powders", label: "Dry powders or sachets" },
  { value: "other", label: "Other" },
];
