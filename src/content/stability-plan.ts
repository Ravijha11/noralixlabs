/*
 * The stability planner on /services/stability-studies.
 *
 * Technical text: it goes live only after a named scientist approves it.
 * Already on the site (service page and stability guide): the three long-term conditions and their zones,
 * accelerated testing at 40 °C/75% RH for 6 months at 0, 3 and 6 months, the intermediate condition and
 * when it is needed, and the data normally included at submission.
 * From ICH Q1 (2026): section 6 for the long-term and intermediate time points, section 7.2 (Table 4) for the
 * conditions, section 3.2.1 (Table 1) for the data at submission.
 * The 36-month shelf life is sample data and is labelled "Example" on the page.
 */

/** The length of the example study, in months. The timeline is drawn to this scale. */
export const PLAN_MONTHS = 36;

export type PlanStudy = {
  kind: "long-term" | "accelerated" | "intermediate";
  name: string;
  condition: string;
  /** How long the study runs, in months. */
  months: number;
  /** The months at which samples are tested. */
  pulls: number[];
  /** The months of data ICH Q1 asks for at submission: an abbreviated submission first, then a new chemical entity. */
  submission?: number[];
  note: string;
};

export type PlanClimate = {
  id: "z2" | "z4a" | "z4b";
  zone: string;
  climate: string;
  longTerm: string;
};

/** In order of how demanding the long-term condition is. The last one chosen in this order sets the plan. */
export const planClimates: PlanClimate[] = [
  { id: "z2", zone: "Zones I and II", climate: "Temperate and subtropical", longTerm: "25 °C/60% RH" },
  { id: "z4a", zone: "Zone IVa", climate: "Hot and humid", longTerm: "30 °C/65% RH" },
  { id: "z4b", zone: "Zone IVb", climate: "Hot and very humid", longTerm: "30 °C/75% RH" },
];

/** The climate shown when the page opens. The service page names it for hot and very humid markets. */
export const PLAN_DEFAULT: PlanClimate["id"] = "z4b";

const ACCELERATED: PlanStudy = {
  kind: "accelerated",
  name: "Accelerated",
  condition: "40 °C/75% RH",
  months: 6,
  pulls: [0, 3, 6],
  submission: [6],
  note: "The study runs for 6 months, with at least three time points including the start and the end.",
};

const INTERMEDIATE: PlanStudy = {
  kind: "intermediate",
  name: "Intermediate",
  condition: "30 °C/65% RH or 30 °C/75% RH",
  months: 12,
  pulls: [0, 6, 9, 12],
  note: "Only when the accelerated study shows a significant change. At least four time points.",
};

export function planStudies(climate: PlanClimate): PlanStudy[] {
  const longTerm: PlanStudy = {
    kind: "long-term",
    name: "Long-term",
    condition: climate.longTerm,
    months: PLAN_MONTHS,
    pulls: [0, 3, 6, 9, 12, 18, 24, 36],
    submission: [6, 12],
    note: `Every 3 months in the first year, every 6 months in the second year and once a year after that.${climate.id === "z4a" ? " ICH Q1 also lists 30 °C/75% RH for this zone." : ""}`,
  };
  // ICH Q1 calls for the intermediate condition only when the long-term condition is 25 °C/60% RH.
  return climate.id === "z2" ? [longTerm, ACCELERATED, INTERMEDIATE] : [longTerm, ACCELERATED];
}

export const planText = {
  title: "Stability planner",
  lead: "Choose the climate of the markets you will file in. The planner shows the storage conditions and the months at which samples are tested.",
  question: "Where will you file?",
  none: "Choose at least one climate to see the plan.",
  example: "A product stored at room temperature, with a proposed shelf life of 36 months.",
  many: "You chose more than one climate. Under ICH Q1, data at the most demanding condition can support all the markets, as long as the product stays within its limits there and the labelling meets regional requirements.",
  submission:
    "Data at submission under ICH Q1 for synthetic products, on three primary batches. A generic or other abbreviated submission: 6 months of long-term and 6 months of accelerated data. A new chemical entity: 12 months of long-term and 6 months of accelerated data.",
  limits:
    "Refrigerated and frozen products use different conditions, and regional requirements can differ. For your product, the batches, packs, storage conditions, time points and tests are defined in a protocol you approve before samples are placed.",
  guide: { href: "/blog/ich-q1a-stability-studies-guide", label: "ICH stability studies: types, conditions and zones" },
};

/** "0, 3 and 6" */
export const listMonths = (months: number[]) => `${months.slice(0, -1).join(", ")} and ${months[months.length - 1]}`;
