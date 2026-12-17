/*
 * The words in the visuals on four service pages: the process route map, the example chromatogram,
 * the Module 3 tree and the two sites of a technology transfer.
 *
 * Technical text: it goes live only after a named scientist approves it.
 * Almost every sentence repeats the service page or the guide of the same subject. What is new is listed,
 * with its source, in docs/redesign/PHASE4_VISUALS.md.
 */
import { sampleDocuments } from "@/content/documents";

/* ---------- Formulation development: the process route map ---------- */

export const routeMap = {
  title: "Process route map",
  lead: "For a tablet, the properties of the API and of the blend decide how it is made. The map shows the three routes and the reason for each.",
  start: {
    name: "What the API data shows",
    text: "Solubility, particle size, polymorphism and hygroscopicity, from the pre-formulation review.",
  },
  routes: [
    {
      id: "dc",
      when: "The blend flows and compresses well",
      name: "Direct compression",
      why: ["Simple process, fewer variables", "Lower cost and faster scale-up"],
      watch: ["Flow and blend uniformity at scale", "Content uniformity for low-dose drugs", "Sensitivity to the lubricant"],
    },
    {
      id: "dry",
      when: "The blend needs granulation and the API is sensitive to moisture",
      name: "Dry granulation",
      why: ["Avoids moisture", "Suitable for moisture-sensitive APIs"],
      watch: ["Compaction can change dissolution"],
    },
    {
      id: "wet",
      when: "The blend needs granulation and the API tolerates moisture and heat",
      name: "Wet granulation",
      why: ["Improved flow, compressibility and uniformity", "More robust for a difficult API"],
      watch: ["Exposure to heat and moisture", "More process parameters to control"],
    },
  ],
  note: "A general map for tablets. The route for your product is chosen from its own data, and the formulation development report records the options tried and why the final one was chosen.",
};

/* ---------- Analytical methods: the example chromatogram ---------- */

export type ChromCheck = { id: "spec" | "range" | "acc" | "prec" | "limit" | "robust"; name: string; marked: string; text: string };

export const chromatogram = {
  title: "What validation checks",
  lead: "An example chromatogram from an HPLC method. Choose a validation parameter to see what it checks on the curve.",
  question: "Validation parameter",
  example: "A drawn chromatogram, not data from a real product.",
  peaks: "1 and 4: impurities. 2: a degradation product. 3: the API.",
  axes: { x: "Time", y: "Detector response" },
  checks: [
    {
      id: "spec",
      name: "Specificity",
      marked: "The gap between the degradation product and the API peak",
      text: "The method can measure the API in the presence of excipients, impurities and degradation products. Known impurities are resolved from the main peak.",
    },
    {
      id: "range",
      name: "Response and range",
      marked: "The API peak at five concentrations",
      text: "The response relates reliably to concentration across the reportable range: for an assay, typically around 80 to 120% of nominal; for impurities, from the quantitation limit to a defined upper level.",
    },
    {
      id: "acc",
      name: "Accuracy",
      marked: "The amount found against the known amount",
      text: "How close the result is to the true value: recovery at several levels for an assay, and spike recovery near the reporting thresholds and specification limits for impurities.",
    },
    {
      id: "prec",
      name: "Precision",
      marked: "Six injections of the same sample, drawn over each other",
      text: "Repeatability: the same analyst, day and equipment. Intermediate precision: different days, analysts or instruments.",
    },
    {
      id: "limit",
      name: "Detection and quantitation limits",
      marked: "A small impurity peak against the baseline noise",
      text: "For impurity methods. The quantitation limit is demonstrated, by signal-to-noise or by a calibration approach, and must be precise enough at that level.",
    },
    {
      id: "robust",
      name: "Robustness",
      marked: "The API peak after small changes to the method",
      text: "Whether small, deliberate changes affect the results: flow rate, column temperature, pH of the mobile phase. Under ICH Q14 it is normally studied during development.",
    },
  ] satisfies ChromCheck[],
  note: "Which parameters apply depends on what the method is for. They are fixed, with their acceptance criteria, in the validation protocol before testing starts.",
};

/* ---------- Dossier preparation: the Module 3 tree ---------- */

const module3 = sampleDocuments.find((doc) => doc.id === "module-3");

/** What the client supplies for each drug product section. From the list on the dossier service page. */
const SUPPLY: Record<string, string> = {
  "3.2.P.1": "The development report, which records the formula.",
  "3.2.P.2": "The development report.",
  "3.2.P.3": "Batch manufacturing records.",
  "3.2.P.4": "Excipient specifications.",
  "3.2.P.5": "Specifications, analytical method validation reports and batch results.",
  "3.2.P.6": "Analytical method validation reports, which name the standards used.",
  "3.2.P.7": "Packaging specifications.",
  "3.2.P.8": "Stability data.",
};

export const moduleTree = {
  title: "Module 3, section by section",
  lead: "Open a section to see what we write and what you supply.",
  substance: {
    number: "3.2.S",
    title: "Drug substance",
    write: "The drug substance section, compiled from the API manufacturer's information.",
    supply: "API information: the DMF, CEP or open part.",
  },
  product: {
    number: "3.2.P",
    title: "Drug product",
    sections: (module3?.contents ?? []).map((section) => ({
      number: section.number,
      title: section.title,
      write: section.note,
      supply: SUPPLY[section.number] ?? "",
    })),
  },
  others: [
    { number: "3.2.A", title: "Appendices" },
    { number: "3.2.R", title: "Regional information" },
    { number: "3.3", title: "Literature references" },
  ],
  note: "Headings are those of ICH M4Q. The proposal states which sections we author and which you supply.",
};

/* ---------- Technology transfer: the two sites ---------- */

export const transferSites = {
  title: "From one site to the other",
  lead: "What moves from the sending unit to the receiving unit, stage by stage.",
  sending: "Sending unit",
  receiving: "Receiving unit",
  moves: "What moves",
  stages: [
    {
      name: "Planning and gap assessment",
      send: "Scope, responsibilities of both units and acceptance criteria are agreed before work starts.",
      docs: ["Transfer protocol", "Risk and gap assessment"],
      receive: "Its equipment, scale and materials are compared with those of the sending unit.",
    },
    {
      name: "Process knowledge and documents",
      send: "Master formula, process description, critical process parameters, in-process controls and the development history behind them.",
      docs: ["Process knowledge package", "Bill of materials and specifications"],
      receive: "Receives the process, its limits and the reasons behind them.",
    },
    {
      name: "Analytical method transfer",
      send: "The validated methods, with a transfer protocol for each.",
      docs: ["Method transfer protocols and reports"],
      receive: "The laboratory shows it runs each method with equivalent results.",
    },
    {
      name: "Trial and scale-up batches",
      send: "Nothing new to send. The batches are made at the receiving site.",
      docs: [],
      receive: "Makes trial and scale-up batches.",
    },
    {
      name: "Exhibit or validation batches",
      send: "Nothing new to send. The process is confirmed at the receiving site.",
      docs: [],
      receive: "Makes exhibit or validation batches that confirm the process at commercial scale.",
    },
    {
      name: "Transfer report",
      send: "Results are compared with the acceptance criteria.",
      docs: ["Technology transfer report"],
      receive: "Deviations and their resolution are recorded, and the project is closed.",
    },
  ],
  note: "Analytical methods are transferred before product batches, because the receiving site needs them to release and assess its own batches. The proposal sets out what support we give during trial and exhibit batches.",
};
