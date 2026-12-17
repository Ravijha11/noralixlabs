/*
 * Text for the six medicines: the parts a visitor can select and what each one does.
 * These are general statements about dosage forms, not claims about a client product.
 * A scientist must approve every line before launch (docs/redesign/OWNER_INPUTS.md, item 1.7).
 */

export type FormId = "tablet" | "capsule" | "injectable" | "semi-solid" | "liquid-oral" | "dry-powder";

export type FormPart = {
  id: string;
  name: string;
  /** One short line for tables. */
  role: string;
  /** What the part does and why it matters in development. */
  text: string;
  link: { href: string; label: string };
};

export type TabletPart = "active" | "filler" | "binder" | "disintegrant" | "coating";

export type PartContent = FormPart & { id: TabletPart };

export type DosageFormContent = {
  id: FormId;
  /** Label on the chooser. */
  name: string;
  /** The object in the picture, as used in "Open the tablet". */
  object: string;
  /** Text alternative for the closed and opened pictures. */
  closed: string;
  opened: string;
  parts: FormPart[];
  /** A limit that must be shown with this form. */
  note?: string;
};

const FORMULATION = { href: "/services/formulation-development", label: "Formulation development" };
const STABILITY = { href: "/services/stability-studies", label: "Stability studies" };
const ANALYTICAL = { href: "/services/analytical-method-development-validation", label: "Analytical method development" };

export const TABLET_PART_CONTENT: PartContent[] = [
  {
    id: "active",
    name: "Active ingredient",
    role: "The drug substance",
    text: "The drug substance itself. Its particle size and solid form decide how fast it dissolves, so they are measured before any excipient is chosen.",
    link: FORMULATION,
  },
  {
    id: "filler",
    name: "Filler",
    role: "Gives the tablet its bulk",
    text: "Makes a small dose large enough to press and handle. The grade is chosen for how it flows into the die and how it compresses.",
    link: FORMULATION,
  },
  {
    id: "binder",
    name: "Binder",
    role: "Holds the granules together",
    text: "Holds the granules together after compression. Too little and the tablet crumbles. Too much and it dissolves slowly.",
    link: FORMULATION,
  },
  {
    id: "disintegrant",
    name: "Disintegrant",
    role: "Breaks the tablet apart in water",
    text: "Swells when wet and breaks the tablet apart so the drug can dissolve. A dissolution test shows whether it does its job.",
    link: { href: ANALYTICAL.href, label: "Dissolution method development" },
  },
  {
    id: "coating",
    name: "Film coating",
    role: "Protects the core",
    text: "A thin polymer layer that keeps moisture and light away from the core and makes the tablet easier to swallow. A stability study shows whether it protects enough.",
    link: STABILITY,
  },
];

export const DOSAGE_FORMS: DosageFormContent[] = [
  {
    id: "tablet",
    name: "Tablet",
    object: "tablet",
    closed: "A round blue film-coated tablet with a score line across the top.",
    opened: "The same tablet broken in two along its score line. The cut faces show the off-white core inside the thin blue coating.",
    parts: TABLET_PART_CONTENT,
  },
  {
    id: "capsule",
    name: "Capsule",
    object: "capsule",
    closed: "A hard two-piece capsule with a blue cap and a white body.",
    opened: "The same capsule with the cap pulled off the body. Small round pellets have spilled from the open body.",
    parts: [
      {
        id: "shell",
        name: "Shell",
        role: "Holds the fill",
        text: "Two pieces, a cap and a body, made of gelatin or HPMC. The shell holds some water. If it dries out it turns brittle, and if it takes up water it softens, so storage conditions are tested.",
        link: STABILITY,
      },
      {
        id: "fill",
        name: "Pellets or powder",
        role: "Carries the drug",
        text: "A powder blend or small coated pellets. The fill must flow evenly so that every capsule holds the same weight. Pellets can carry a coating that releases the drug later.",
        link: FORMULATION,
      },
    ],
  },
  {
    id: "injectable",
    name: "Injectable",
    object: "vial",
    closed: "A small amber glass vial with a grey rubber stopper and an aluminium seal.",
    opened: "The same vial with the aluminium seal and the rubber stopper taken off and placed beside it.",
    note: "We do not offer sterile manufacturing.",
    parts: [
      {
        id: "solution",
        name: "Solution or freeze-dried cake",
        role: "The drug product",
        text: "The drug in solution, or dried to a cake when it is not stable in water. Formulation work sets the pH, the buffer and the other excipients.",
        link: FORMULATION,
      },
      {
        id: "stopper",
        name: "Stopper",
        role: "Closes the vial",
        text: "The rubber touches the product for its whole shelf life, so the formulation and the stopper must be compatible.",
        link: FORMULATION,
      },
      {
        id: "seal",
        name: "Seal",
        role: "Holds the stopper in place",
        text: "An aluminium crimp that keeps the stopper tight, so the container stays closed until use.",
        link: STABILITY,
      },
      {
        id: "light",
        name: "Light protection",
        role: "Amber glass filters light",
        text: "Some drugs break down in light. A photostability study shows whether the product needs amber glass or a carton.",
        link: STABILITY,
      },
    ],
  },
  {
    id: "semi-solid",
    name: "Semi-solid",
    object: "tube",
    closed: "A plain white aluminium tube with a white screw cap.",
    opened: "The same tube with the cap off and a short ribbon of white cream squeezed out beside it.",
    parts: [
      {
        id: "oil",
        name: "Oil phase",
        role: "Carries oil-soluble ingredients",
        text: "Oils and waxes. They give the cream its feel on the skin and carry the ingredients that dissolve in oil.",
        link: FORMULATION,
      },
      {
        id: "water",
        name: "Water phase",
        role: "Carries water-soluble ingredients",
        text: "Water and the ingredients that dissolve in it. It usually needs a preservative, because microbes can grow in water.",
        link: FORMULATION,
      },
      {
        id: "emulsifier",
        name: "Emulsifier",
        role: "Keeps oil and water mixed",
        text: "Holds the two phases together as fine droplets. With the wrong type or amount, the cream separates in storage.",
        link: STABILITY,
      },
      {
        id: "liner",
        name: "Tube liner",
        role: "Keeps the cream off the metal",
        text: "A lacquer layer inside the aluminium tube. It stops the cream from reacting with the metal.",
        link: STABILITY,
      },
    ],
  },
  {
    id: "liquid-oral",
    name: "Liquid oral",
    object: "bottle",
    closed: "An amber glass bottle with a white screw cap.",
    opened: "The same bottle with the cap off, and a small measuring cup holding some of the liquid beside it.",
    parts: [
      {
        id: "liquid",
        name: "Solution or suspension",
        role: "The medicine",
        text: "In a solution the drug is dissolved. In a suspension it is fine particles, which must spread evenly again when the bottle is shaken so that every dose is the same.",
        link: FORMULATION,
      },
      {
        id: "closure",
        name: "Closure",
        role: "Seals the bottle",
        text: "The cap and its liner keep the liquid in and air out. Stability studies use the same bottle and cap that are planned for the market.",
        link: STABILITY,
      },
    ],
  },
  {
    id: "dry-powder",
    name: "Dry powder",
    object: "sachet",
    closed: "A plain white foil sachet with sealed edges.",
    opened: "The same sachet with one corner torn open and a small pile of white granules beside it.",
    parts: [
      {
        id: "powder",
        name: "Powder or granules",
        role: "One measured dose",
        text: "A dose that is mixed with water before use. It must flow well into the sachet during filling and disperse quickly in the glass.",
        link: FORMULATION,
      },
      {
        id: "barrier",
        name: "Moisture barrier",
        role: "Keeps water vapour out",
        text: "A foil layer inside the sachet. Many powders take up moisture from the air, so the pack material is chosen with stability data.",
        link: STABILITY,
      },
    ],
  },
];

export function getDosageForm(id: FormId): DosageFormContent {
  return DOSAGE_FORMS.find((form) => form.id === id) ?? DOSAGE_FORMS[0];
}
