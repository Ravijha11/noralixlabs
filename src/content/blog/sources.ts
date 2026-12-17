/*
 * The published guidelines each guide refers to. Every guideline listed for a guide is named in that guide's text.
 * Links go to the publisher's own page or file.
 */
export type GuideSource = { name: string; subject: string; publisher: string; href?: string };

const ICH_QUALITY = "https://www.ich.org/page/quality-guidelines";
const ICH_CTD = "https://www.ich.org/page/ctd";

const Q1: GuideSource = {
  name: "ICH Q1",
  subject: "Stability testing of drug substances and drug products. Final version, adopted 17 November 2026",
  publisher: "ICH, final guideline (PDF)",
  href: "https://database.ich.org/sites/default/files/ICH_Q1_Step4_FinalGuideline_2026_1711.pdf",
};
const Q2: GuideSource = { name: "ICH Q2(R2)", subject: "Validation of analytical procedures", publisher: "ICH quality guidelines", href: ICH_QUALITY };
const Q14: GuideSource = { name: "ICH Q14", subject: "Analytical procedure development", publisher: "ICH quality guidelines", href: ICH_QUALITY };
const M4: GuideSource = { name: "ICH M4", subject: "The Common Technical Document", publisher: "ICH, CTD page", href: ICH_CTD };
const WHO_STABILITY: GuideSource = {
  name: "WHO Technical Report Series 1010, Annex 10",
  subject: "Stability testing of active pharmaceutical ingredients and finished pharmaceutical products",
  publisher: "World Health Organization",
  href: "https://www.who.int/publications/m/item/trs1010-annex10",
};
const FDA_METHODS: GuideSource = {
  name: "Analytical Procedures and Methods Validation for Drugs and Biologics",
  subject: "Guidance for industry, July 2015",
  publisher: "US FDA (PDF)",
  href: "https://www.fda.gov/media/87801/download",
};
const WHO_VALIDATION: GuideSource = {
  name: "WHO Technical Report Series 1019, Annex 3",
  subject: "Good manufacturing practices: guidelines on validation. Appendix 4, analytical procedure validation",
  publisher: "World Health Organization",
  href: "https://www.who.int/publications/m/item/trs1019-annex3",
};
const WHO_TRANSFER: GuideSource = {
  name: "WHO Technical Report Series 1044, Annex 4",
  subject: "Guidelines on technology transfer in pharmaceutical manufacturing",
  publisher: "World Health Organization",
  href: "https://www.who.int/publications/m/item/trs1044-annex4",
};
const WHO_COUNTRIES: GuideSource = {
  name: "WHO list of long-term stability conditions by Member State",
  subject: "Technical Report Series 953, Annex 2, Appendix 1. Update of March 2021",
  publisher: "World Health Organization",
  href: "https://www.who.int/publications/m/item/trs953-annex2-appendix1",
};
const CDSCO_RULES: GuideSource = {
  name: "New Drugs and Clinical Trials Rules, 2019",
  subject: "Second Schedule, stability testing of new drugs. Text with amendments to January 2022",
  publisher: "CDSCO, Government of India (PDF)",
  href: "https://cdsco.gov.in/opencms/resources/UploadCDSCOWeb/2022/new_DC_rules/NEW%20DRUGS%20ANDctrS%20RULE,%202019.pdf",
};
const FDA_DISSOLUTION_1997: GuideSource = {
  name: "FDA guidance, 1997",
  subject: "Dissolution testing of immediate release solid oral dosage forms",
  publisher: "US FDA (PDF)",
  href: "https://www.fda.gov/media/70936/download",
};
const FDA_DISSOLUTION_2018: GuideSource = {
  name: "FDA guidance, 2018",
  subject: "Dissolution testing and acceptance criteria for immediate-release solid oral dosage form drug products containing high solubility drug substances",
  publisher: "US FDA (PDF)",
  href: "https://www.fda.gov/media/92988/download",
};
const EMA_DISSOLUTION: GuideSource = {
  name: "EMA reflection paper EMA/CHMP/CVMP/QWP/336031/2017",
  subject: "Dissolution specification for generic solid oral immediate release products with systemic action",
  publisher: "European Medicines Agency (PDF)",
  href: "https://www.ema.europa.eu/en/documents/scientific-guideline/reflection-paper-dissolution-specification-generic-solid-oral-immediate-release-products-systemic-action-first-version_en.pdf",
};
const M9: GuideSource = {
  name: "ICH M9",
  subject: "Biopharmaceutics classification system-based biowaivers",
  publisher: "ICH, final guideline (PDF)",
  href: "https://database.ich.org/sites/default/files/M9_Guideline_Step4_2019_1116.pdf",
};
const Q6A: GuideSource = {
  name: "ICH Q6A",
  subject: "Specifications: test procedures and acceptance criteria, chemical substances",
  publisher: "ICH, final guideline (PDF)",
  href: "https://database.ich.org/sites/default/files/Q6A%20Guideline.pdf",
};

export const guideSources: Record<string, GuideSource[]> = {
  "ich-q1a-stability-studies-guide": [Q1, Q2, Q14, WHO_STABILITY],
  "analytical-method-validation-ich-q2": [Q2, Q14, Q1],
  "ctd-vs-ectd-dossier-guide": [M4, Q1, Q2, Q14],
  "how-to-choose-pharmaceutical-cro": [Q1, Q2],
  "pharmaceutical-technology-transfer-guide": [Q1, Q2],
  "tablet-formulation-development-process": [Q1, Q2],
  "hplc-method-development-steps": [Q14, Q2, WHO_VALIDATION],
  "dissolution-method-development": [FDA_DISSOLUTION_1997, FDA_DISSOLUTION_2018, EMA_DISSOLUTION, M9, Q6A, Q2],
  "accelerated-vs-long-term-stability": [Q1, WHO_STABILITY, WHO_COUNTRIES, CDSCO_RULES],
  "analytical-method-validation-vs-verification-vs-transfer": [Q2, Q14, FDA_METHODS, WHO_VALIDATION, WHO_TRANSFER],
  "forced-degradation-studies-guide": [Q1, Q2, WHO_STABILITY],
};
