/*
 * The published guidelines each guide refers to. Every guideline listed for a guide is named in that guide's text.
 * Links go to the publisher's own index page, where the current version of each guideline is kept.
 */
export type GuideSource = { name: string; subject: string; publisher: string; href?: string };

const ICH_QUALITY = "https://www.ich.org/page/quality-guidelines";
const ICH_CTD = "https://www.ich.org/page/ctd";

const Q1A: GuideSource = { name: "ICH Q1A(R2)", subject: "Stability testing of new drug substances and products", publisher: "ICH quality guidelines", href: ICH_QUALITY };
const Q1B: GuideSource = { name: "ICH Q1B", subject: "Photostability testing of new drug substances and products", publisher: "ICH quality guidelines", href: ICH_QUALITY };
const Q1E: GuideSource = { name: "ICH Q1E", subject: "Evaluation of stability data", publisher: "ICH quality guidelines", href: ICH_QUALITY };
const Q2: GuideSource = { name: "ICH Q2(R2)", subject: "Validation of analytical procedures", publisher: "ICH quality guidelines", href: ICH_QUALITY };
const Q14: GuideSource = { name: "ICH Q14", subject: "Analytical procedure development", publisher: "ICH quality guidelines", href: ICH_QUALITY };
const M4: GuideSource = { name: "ICH M4", subject: "The Common Technical Document", publisher: "ICH, CTD page", href: ICH_CTD };
const WHO_STABILITY: GuideSource = {
  name: "WHO Technical Report Series 1010, Annex 10",
  subject: "Stability testing of active pharmaceutical ingredients and finished pharmaceutical products",
  publisher: "World Health Organization",
};

export const guideSources: Record<string, GuideSource[]> = {
  "ich-q1a-stability-studies-guide": [Q1A, Q1B, Q1E, Q2, Q14, WHO_STABILITY],
  "analytical-method-validation-ich-q2": [Q2, Q14, Q1A, Q1B],
  "ctd-vs-ectd-dossier-guide": [M4, Q1A, Q2, Q14],
  "how-to-choose-pharmaceutical-cro": [Q1A, Q2],
  "pharmaceutical-technology-transfer-guide": [Q1A, Q2],
  "tablet-formulation-development-process": [Q1A, Q2],
};
