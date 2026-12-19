/*
 * The fixed answers of the contact form and the quote form.
 * The browser shows them and the server accepts only these values. This file imports nothing,
 * so a form can use it without loading the validation code.
 */

export const CONTACT_PROJECT_STAGES = [
  "Early development",
  "Formulation optimization",
  "Analytical validation",
  "Stability studies",
  "Regulatory filing",
  "Technology transfer",
  "Not sure yet",
] as const;

export const CONTACT_SERVICE_INTERESTS = [
  "Formulation development",
  "Analytical methods",
  "Packaging compatibility",
  "Stability studies",
  "Regulatory filing",
  "Technology transfer",
  "Not sure yet",
] as const;

export const RFQ_DOSAGE_FORMS = ["tablets", "capsules", "injectables", "semi_solids", "liquid_orals", "dry_powders", "other"] as const;

export const RFQ_PROJECT_STAGES = ["concept", "development", "analytical", "stability", "tech_transfer", "regulatory"] as const;

/** Quote form, step 1: the markets the product will be filed in. Any other country goes in "Other countries" (MarketPicker.tsx). `code` is the country's ISO code. */
export const RFQ_MARKETS = [
  { value: "india", label: "India", code: "IN" },
  { value: "uae", label: "United Arab Emirates", code: "AE" },
  { value: "saudi_arabia", label: "Saudi Arabia", code: "SA" },
  { value: "brazil", label: "Brazil", code: "BR" },
  { value: "russia", label: "Russia", code: "RU" },
  { value: "mexico", label: "Mexico", code: "MX" },
  { value: "malaysia", label: "Malaysia", code: "MY" },
  { value: "vietnam", label: "Vietnam", code: "VN" },
  { value: "chile", label: "Chile", code: "CL" },
] as const;

/** Characters in "other_markets": room for about thirty country names. */
export const OTHER_MARKETS_MAXIMUM = 400;

/** Quote form, step 2: the five services, and one answer for people who do not know yet. `slug` is the service page. */
export const RFQ_SERVICES = [
  { value: "formulation", label: "Formulation development", slug: "formulation-development" },
  { value: "analytical", label: "Analytical methods", slug: "analytical-method-development-validation" },
  { value: "stability", label: "Stability studies", slug: "stability-studies" },
  { value: "dossier", label: "CTD dossier", slug: "dossier-preparation" },
  { value: "tech_transfer", label: "Technology transfer", slug: "technology-transfer" },
  { value: "not_sure", label: "Not sure yet", slug: "" },
] as const;

/* The same labels as dosageFormOptions and stageOptions in src/content/stages.ts. */
export const RFQ_DOSAGE_FORM_LABELS: Record<(typeof RFQ_DOSAGE_FORMS)[number], string> = {
  tablets: "Tablets",
  capsules: "Capsules",
  injectables: "Injectables",
  semi_solids: "Semi-solids",
  liquid_orals: "Liquid orals",
  dry_powders: "Dry powders or sachets",
  other: "Other",
};

export const RFQ_PROJECT_STAGE_LABELS: Record<(typeof RFQ_PROJECT_STAGES)[number], string> = {
  concept: "Concept or early feasibility",
  development: "Formulation development",
  analytical: "Analytical method work",
  stability: "Stability studies",
  tech_transfer: "Technology transfer",
  regulatory: "Dossier or regulatory support",
};

/** The rules the browser and the server both apply. */
export const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M} .,'’\-]{1,79}$/u;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MESSAGE_MINIMUM = 10;
