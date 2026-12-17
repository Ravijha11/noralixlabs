/*
 * Sample structures of the three documents a project ends with.
 *
 * These are contents lists only. They hold no data, no results and no client names.
 * Module 3 headings are those of the Common Technical Document (ICH M4Q).
 * Validation characteristics are those listed in ICH Q2(R2).
 * A scientist must approve every line before launch (docs/redesign/OWNER_INPUTS.md, item 1.7).
 */

export type SampleDocument = {
  id: string;
  name: string;
  purpose: string;
  basis: string;
  /** Width of the number column in the contents list. */
  numberWidth: string;
  service: { href: string; label: string };
  contents: { number: string; title: string; note: string }[];
};

const numbered = (rows: [string, string][]) => rows.map(([title, note], i) => ({ number: String(i + 1), title, note }));

export const sampleDocuments: SampleDocument[] = [
  {
    id: "development",
    name: "Development report",
    purpose: "Records why the formula and the process are what they are, so your production team can repeat the work and your regulatory team can defend it.",
    basis: "Written once development trials are complete.",
    numberWidth: "1.8em",
    service: { href: "/services/formulation-development", label: "Formulation development" },
    contents: numbered([
      ["Target product profile", "What the product must be: dosage form, strength, release, pack and target markets."],
      ["Reference product characterisation", "For a generic, what was measured on the reference product."],
      ["Drug substance properties", "The API properties that affect the formulation: solubility, particle size, polymorphism and hygroscopicity."],
      ["Drug–excipient compatibility", "Which excipients were tested with the API, and what was found."],
      ["Formulation trials and selection", "The options tried, and why the final formula was chosen."],
      ["Manufacturing process development", "The process chosen, with its critical process parameters."],
      ["Dissolution comparison with the reference product", "The profiles compared, and the method used to tell formulations apart."],
      ["Proposed specification", "The tests and limits proposed for the product, with the reason for each."],
      ["Stability data summary", "The stability data available when the report is written."],
      ["Recommendations for scale-up", "What the manufacturing site should watch as the batch size grows."],
    ]),
  },
  {
    id: "validation",
    name: "Validation report",
    purpose: "Shows that an analytical method measures what it should, and keeps doing so in another analyst's hands.",
    basis: "One report per method. The characteristics are those listed in ICH Q2(R2).",
    numberWidth: "1.8em",
    service: { href: "/services/analytical-method-development-validation", label: "Analytical method development and validation" },
    contents: numbered([
      ["Scope and method summary", "The procedure, what it measures and the range it must cover."],
      ["System suitability", "The checks that show the system is fit to use on the day of testing."],
      ["Specificity", "Evidence that the method measures the analyte in the presence of excipients, impurities and degradation products."],
      ["Linearity and range", "The response of the method across the range it reports."],
      ["Accuracy", "How close the results are to the true value, at levels across the range."],
      ["Precision", "Repeatability, and intermediate precision between days, analysts or instruments."],
      ["Detection and quantitation limits", "For impurity methods, the lowest amounts that can be detected and measured."],
      ["Robustness", "How small, deliberate changes to the method affect the result. ICH Q14 recommends studying this during development."],
      ["Solution stability", "How long sample and standard solutions can be kept before analysis."],
      ["Conclusion and raw data index", "Whether each acceptance criterion was met, and where each set of raw data is held."],
    ]),
  },
  {
    id: "module-3",
    name: "Module 3 quality section",
    purpose: "The quality part of your dossier for the drug product, in the order a reviewer expects to find it.",
    basis: "Section numbers are those of the Common Technical Document (ICH M4Q).",
    numberWidth: "4.6em",
    service: { href: "/services/dossier-preparation", label: "CTD dossier preparation" },
    contents: [
      { number: "3.2.P.1", title: "Description and composition", note: "The dosage form, and every component with its amount and its function." },
      { number: "3.2.P.2", title: "Pharmaceutical development", note: "Why the formulation, the process and the pack were chosen." },
      { number: "3.2.P.3", title: "Manufacture", note: "The manufacturer, the batch formula, the process and its controls, and process validation." },
      { number: "3.2.P.4", title: "Control of excipients", note: "The specification and test methods for each excipient." },
      { number: "3.2.P.5", title: "Control of drug product", note: "The specification, the analytical procedures and their validation, batch analyses and the justification of the limits." },
      { number: "3.2.P.6", title: "Reference standards or materials", note: "The standards used to test the product." },
      { number: "3.2.P.7", title: "Container closure system", note: "A description of the pack and its specifications." },
      { number: "3.2.P.8", title: "Stability", note: "The summary and conclusion, the post-approval protocol and the stability data." },
    ],
  },
];
