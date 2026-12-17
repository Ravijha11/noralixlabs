import type { FormId } from "@/components/medicine/content";

/*
 * The six dosage-form pages (/dosage-forms/[slug]).
 *
 * The "risks" are general statements about how each dosage form behaves in development.
 * They are not claims about Noralix Labs or about any client product.
 * Statements about what we do repeat the approved service copy in src/content/services.ts
 * and the limits in the claims register (G8, G14).
 * A scientist must approve every line before launch (docs/redesign/OWNER_INPUTS.md, item 1.7).
 */

export type DosageFormPage = {
  slug: string;
  /** The medicine shown on the page. */
  formId: FormId;
  /** Value of the "Dosage form" field on the quote form. */
  rfqValue: string;
  /** Short name for links and breadcrumbs. */
  name: string;
  /** <title> without the " | Noralix Labs" suffix. Keep to 50 characters or fewer. */
  title: string;
  /** Meta description. Keep to 160 characters or fewer. */
  description: string;
  h1: string;
  lead: string;
  /** One line for the chooser on /dosage-forms. */
  summary: string;
  examples: string[];
  risks: { title: string; text: string }[];
  /** Related services, each with the part of the work that matters for this form. */
  services: { slug: string; text: string }[];
  guides: { href: string; label: string }[];
  /** A limit that must be shown on the page. */
  limit?: string;
};

const GUIDE = {
  tablets: { href: "/blog/tablet-formulation-development-process", label: "Tablet formulation development process" },
  validation: { href: "/blog/analytical-method-validation-ich-q2", label: "Analytical method validation under ICH Q2(R2)" },
  stability: { href: "/blog/ich-q1a-stability-studies-guide", label: "ICH Q1 stability studies guide" },
  dissolution: { href: "/blog/dissolution-method-development", label: "Dissolution method development guide" },
  transfer: { href: "/blog/pharmaceutical-technology-transfer-guide", label: "Technology transfer: process, stages and documents" },
  dossier: { href: "/blog/ctd-vs-ectd-dossier-guide", label: "CTD vs eCTD dossier guide" },
  partner: { href: "/blog/how-to-choose-pharmaceutical-cro", label: "How to choose a development partner" },
};

export const dosageFormPages: DosageFormPage[] = [
  {
    slug: "tablets",
    formId: "tablet",
    rfqValue: "tablets",
    name: "Tablets",
    title: "Tablet Formulation Development",
    description:
      "Tablet formulation development: immediate-release, modified-release and coated tablets. The risks we plan for, and the reports your site and dossier need.",
    h1: "Tablet formulation development",
    lead: "Immediate-release, modified-release and film-coated tablets. We develop the formula and the process, compare dissolution with the reference product for a generic, and document both for your manufacturing site.",
    summary: "Flow, compression, coating and a dissolution profile that matches the reference product.",
    examples: ["Immediate-release tablets", "Modified-release tablets", "Film-coated tablets"],
    risks: [
      {
        title: "Uneven drug content",
        text: "A blend that flows badly fills the die unevenly, so tablet weight and drug content vary. Low-dose drugs are the most exposed. The choice between direct compression and granulation is made to control this.",
      },
      {
        title: "Capping, lamination and sticking",
        text: "Tablets can split into layers, or stick to the punches, during compression. Trapped air, too many fine particles, too much lubricant and moisture are common causes. They are easier to fix at trial scale than after transfer.",
      },
      {
        title: "Dissolution that does not match the reference product",
        text: "For a generic, the dissolution profile is compared with the reference product. API particle size, binder level, disintegrant and compression force all move the profile.",
      },
      {
        title: "Hardness against disintegration",
        text: "A harder tablet survives coating and packing but may break up slowly. The compression force range is set so that both limits are met.",
      },
      {
        title: "Moisture and heat during processing",
        text: "A sensitive drug can degrade during wet granulation, drying or aqueous coating. The process and the pack are chosen with stability data.",
      },
    ],
    services: [
      { slug: "formulation-development", text: "Pre-formulation review, prototype formulations and the choice between direct compression and granulation." },
      { slug: "analytical-method-development-validation", text: "Assay, related substances and a dissolution method that can tell one formulation from another." },
      { slug: "stability-studies", text: "A protocol for the packs you will market, at the conditions your target markets need." },
      { slug: "technology-transfer", text: "The process description and critical parameters, written for the receiving site." },
    ],
    guides: [GUIDE.tablets, GUIDE.dissolution, GUIDE.transfer],
  },
  {
    slug: "capsules",
    formId: "capsule",
    rfqValue: "capsules",
    name: "Capsules",
    title: "Capsule Formulation Development",
    description:
      "Capsule formulation development for hard gelatin and HPMC capsules: fill uniformity, shell and fill moisture, cross-linking and dissolution on stability.",
    h1: "Capsule formulation development",
    lead: "Hard gelatin and HPMC capsules filled with a powder blend or with pellets. We develop the fill, choose the shell type with stability data, and write the documents your site needs to make the product.",
    summary: "An even fill weight, and a shell that still dissolves at the end of shelf life.",
    examples: ["Hard gelatin capsules", "HPMC capsules", "Powder and pellet fills"],
    risks: [
      {
        title: "Fill weight variation",
        text: "The fill must flow evenly into the capsule body. A blend that flows badly, or that separates during handling, gives capsules that differ in weight and in drug content.",
      },
      {
        title: "Water moving between shell and fill",
        text: "The shell holds water. A fill that takes up water can dry the shell and make it brittle. A wet fill can soften it. The fill and the shell are tested together in storage.",
      },
      {
        title: "Gelatin cross-linking",
        text: "Traces of aldehydes in excipients, and storage at high temperature and humidity, can cross-link gelatin. The shell then dissolves slowly and dissolution results fall during the stability study.",
      },
      {
        title: "Gelatin or HPMC",
        text: "HPMC shells hold less water, which helps a moisture-sensitive drug, but they can dissolve differently from gelatin. The shell type is fixed early because it affects both dissolution and stability.",
      },
      {
        title: "Coated pellets",
        text: "For modified-release pellets, the coating sets the release rate. The coating must be even from pellet to pellet and must survive the filling machine.",
      },
    ],
    services: [
      { slug: "formulation-development", text: "The fill formulation, excipient compatibility and the choice of shell." },
      { slug: "analytical-method-development-validation", text: "Assay, related substances and dissolution methods, validated to ICH Q2(R2)." },
      { slug: "stability-studies", text: "Storage in the market pack, with dissolution followed at every time point." },
      { slug: "technology-transfer", text: "The process description and critical parameters, written for the receiving site." },
    ],
    guides: [GUIDE.dissolution, GUIDE.stability, GUIDE.partner],
  },
  {
    slug: "injectables",
    formId: "injectable",
    rfqValue: "injectables",
    name: "Injectables",
    title: "Injectable Formulation Development",
    description:
      "Injectable formulation and analytical development: solubility, pH and buffer, container compatibility, particles and stability. No sterile manufacturing.",
    h1: "Injectable formulation and analytical development",
    lead: "Formulation and analytical development for solutions, suspensions and freeze-dried products. Our injectable projects cover formulation and analytical development only. We do not offer sterile manufacturing.",
    summary: "Formulation and analytical development only. We do not offer sterile manufacturing.",
    examples: ["Solutions", "Suspensions", "Freeze-dried products"],
    limit: "Injectable projects cover formulation and analytical development only. We do not offer sterile manufacturing.",
    risks: [
      {
        title: "Solubility and pH",
        text: "The drug must stay dissolved for the whole shelf life and when it is diluted for use. The pH, the buffer and any co-solvent are chosen for solubility and for stability, and the two often pull in different directions.",
      },
      {
        title: "Degradation in water",
        text: "Hydrolysis and oxidation are faster in solution than in a solid. Where a solution is not stable enough, a freeze-dried product is considered.",
      },
      {
        title: "Glass and rubber",
        text: "The vial and the stopper touch the product for its whole shelf life, so the formulation and the container must be compatible. Extractables and leachables testing and container-closure integrity testing are specialist work. The project plan should say who does them.",
      },
      {
        title: "Particles",
        text: "The pharmacopoeias limit visible and sub-visible particles in injections. Precipitation, or a reaction with the container, can produce particles during storage.",
      },
      {
        title: "Light",
        text: "Some drugs break down in light. A photostability study designed to ICH Q1 section 8 (formerly ICH Q1B) shows whether the product needs amber glass or a carton.",
      },
      {
        title: "Heat",
        text: "How well the formulation tolerates heat decides whether your sterile manufacturing site can sterilise the filled product, or must filter it and fill it aseptically.",
      },
    ],
    services: [
      { slug: "formulation-development", text: "The pH, buffer and excipients, and compatibility with the vial and stopper." },
      { slug: "analytical-method-development-validation", text: "Assay and related-substances methods shown to be stability-indicating." },
      { slug: "stability-studies", text: "A protocol that includes photostability, with a proposed shelf life and storage statement." },
      { slug: "dossier-preparation", text: "Module 3 quality sections written from your development and stability data." },
    ],
    guides: [GUIDE.stability, GUIDE.validation, GUIDE.dossier],
  },
  {
    slug: "semi-solids",
    formId: "semi-solid",
    rfqValue: "semi_solids",
    name: "Semi-solids",
    title: "Cream, Ointment and Gel Formulation Development",
    description:
      "Semi-solid formulation development for creams, ointments and gels: phase separation, viscosity, preservation, crystal growth and tube compatibility.",
    h1: "Semi-solid formulation development: creams, ointments and gels",
    lead: "Creams, ointments and gels. We develop the base and the process, set the tests that show the product stays uniform, and study it in the tube you plan to market.",
    summary: "A base that stays mixed, keeps its viscosity and is compatible with its tube.",
    examples: ["Creams", "Ointments", "Gels"],
    risks: [
      {
        title: "Phase separation",
        text: "A cream is oil and water held together by an emulsifier. With the wrong type or amount, or after heat and cold in transport, the two phases separate.",
      },
      {
        title: "Viscosity",
        text: "Viscosity changes with temperature, with mixing speed during manufacture and with age. It affects filling, how the product leaves the tube and how it spreads on the skin.",
      },
      {
        title: "Crystal growth",
        text: "A suspended drug can grow larger crystals in storage, and a dissolved drug can come out of solution. Either changes how much drug the base releases.",
      },
      {
        title: "Preservation",
        text: "Microbes can grow in the water phase. The preservative must stay effective for the whole shelf life and after the tube has been opened.",
      },
      {
        title: "Uniformity in the tube",
        text: "Drug content is checked across the batch and at the top, middle and bottom of the tube, because a product that separates is no longer uniform.",
      },
      {
        title: "Tube compatibility",
        text: "An aluminium tube needs an inner lacquer so that the product does not react with the metal. Plastic tubes can take up ingredients or let water out. The pack is chosen with stability data.",
      },
    ],
    services: [
      { slug: "formulation-development", text: "The base, the emulsifier and preservative system, and the manufacturing process." },
      { slug: "analytical-method-development-validation", text: "Assay and related-substances methods that can extract the drug from the base." },
      { slug: "stability-studies", text: "Storage in the market tube, with appearance, viscosity and assay followed over time." },
      { slug: "technology-transfer", text: "The process description and critical parameters, written for the receiving site." },
    ],
    guides: [GUIDE.stability, GUIDE.validation, GUIDE.transfer],
  },
  {
    slug: "liquid-orals",
    formId: "liquid-oral",
    rfqValue: "liquid_orals",
    name: "Liquid orals",
    title: "Liquid Oral Formulation Development",
    description:
      "Liquid oral formulation development for syrups, solutions and suspensions: solubility, redispersion, preservation, taste and stability in the market bottle.",
    h1: "Liquid oral formulation development: syrups, solutions and suspensions",
    lead: "Syrups, oral solutions and oral suspensions. We develop a formulation that gives the same dose from the first spoonful to the last, and study it in the bottle and cap you plan to market.",
    summary: "The same dose in every spoonful, in a bottle that protects the product.",
    examples: ["Syrups", "Oral solutions", "Oral suspensions"],
    risks: [
      {
        title: "Solubility",
        text: "A dissolved drug can come out of solution when the temperature falls or the pH drifts. The solvent system and the pH are set with a margin, not at the limit.",
      },
      {
        title: "Settling and caking",
        text: "In a suspension the particles settle. They must spread evenly again with a few shakes, so that every dose is the same. A hard cake that will not redisperse is a formulation failure.",
      },
      {
        title: "Degradation in water",
        text: "Many drugs are less stable in water than in a tablet. The pH and the buffer are chosen to slow degradation, and the shelf life is set from stability data.",
      },
      {
        title: "Preservation",
        text: "A multi-dose bottle is opened many times. The preservative must stay effective for the shelf life and during use, and must not be lost to the pack.",
      },
      {
        title: "Taste",
        text: "A bitter drug needs sweeteners, flavours or a taste-masking approach. This matters most in medicines for children.",
      },
      {
        title: "Bottle, cap and dosing device",
        text: "Stability studies use the bottle and cap planned for the market. Where a product is sensitive to light, photostability testing shows whether it needs amber glass.",
      },
    ],
    services: [
      { slug: "formulation-development", text: "The solvent or suspending system, the pH and the preservative." },
      { slug: "analytical-method-development-validation", text: "Assay, related substances and, where relevant, preservative content methods." },
      { slug: "stability-studies", text: "Storage in the market bottle, including photostability where the product needs it." },
      { slug: "dossier-preparation", text: "Module 3 quality sections written from your development and stability data." },
    ],
    guides: [GUIDE.stability, GUIDE.validation, GUIDE.dossier],
  },
  {
    slug: "dry-powders-sachets",
    formId: "dry-powder",
    rfqValue: "dry_powders",
    name: "Dry powders and sachets",
    title: "Dry Powder and Sachet Formulation Development",
    description:
      "Dry powder and sachet formulation development: blend uniformity, flow, moisture protection and reconstitution, with the reports your site and dossier need.",
    h1: "Dry powder and sachet formulation development",
    lead: "Powders and granules that are mixed with water before use, filled into sachets or bottles. We develop a blend that stays uniform, fills accurately and disperses quickly.",
    summary: "A blend that stays uniform, fills accurately and stays dry in its pack.",
    examples: ["Dry powders", "Granules", "Sachets"],
    risks: [
      {
        title: "Segregation",
        text: "Particles of different size or density separate during handling, so one sachet can hold more drug than the next. Granulation, or matching the particle sizes, is used to prevent it.",
      },
      {
        title: "Flow and fill weight",
        text: "The powder must flow steadily into the filling machine. Poor flow gives sachets that differ in weight.",
      },
      {
        title: "Moisture uptake",
        text: "Many powders take up moisture from the air, which causes lumps and degradation. The sachet material is chosen with stability data.",
      },
      {
        title: "Mixing with water",
        text: "The dose must disperse or dissolve quickly in the glass, without lumps. For a powder that is made up into a bottle of suspension, the made-up liquid is also studied for the period it will be used.",
      },
      {
        title: "Taste",
        text: "The whole dose is tasted, so bitterness must be controlled with sweeteners, flavours or a taste-masking approach.",
      },
    ],
    services: [
      { slug: "formulation-development", text: "The blend or granule formulation, and the process that makes it." },
      { slug: "analytical-method-development-validation", text: "Assay, related substances and content uniformity methods, validated to ICH Q2(R2)." },
      { slug: "stability-studies", text: "Storage in the market sachet at the conditions your target markets need." },
      { slug: "technology-transfer", text: "The process description and critical parameters, written for the receiving site." },
    ],
    guides: [GUIDE.stability, GUIDE.validation, GUIDE.transfer],
  },
];

export function getDosageFormPage(slug: string) {
  return dosageFormPages.find((page) => page.slug === slug);
}

export const dosageFormPath = (slug: string) => `/dosage-forms/${slug}`;

/** Date these pages last changed, for the sitemap. Update it when the copy changes. */
export const DOSAGE_FORMS_MODIFIED = "2026-12-17";
