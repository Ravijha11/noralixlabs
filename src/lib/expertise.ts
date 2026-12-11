import { dosageForms, type DosageForm } from "@/lib/content";

/** Fallback image (compressed WebP in public/images). */
export const EXPERTISE_IMAGE_FALLBACK = "/images/lab-bench.webp";

const expertiseImageBySlug: Record<string, string> = {
  tablets: "/images/dosage-forms/tablets.webp",
  capsules: "/images/dosage-forms/capsules.webp",
  injectables: "/images/dosage-forms/injectables.webp",
  "semi-solids": "/images/dosage-forms/semi-solids.webp",
  "liquid-orals": "/images/dosage-forms/liquid-orals.webp",
  "dry-powders-sachets": "/images/dosage-forms/dry-powders-sachets.webp",
};

/** Honest descriptions of the illustrations (they are illustrations, not photos of our lab). */
export const expertiseImageAlt: Record<string, string> = {
  tablets: "Illustration of coated and uncoated tablets on a laboratory bench",
  capsules: "Illustration of an HPMC capsule",
  injectables: "Illustration of injectable vials and a syringe",
  "semi-solids": "Illustration of an ointment jar, a cream tube and a gel bottle",
  "liquid-orals": "Illustration of oral solution, syrup and suspension bottles",
  "dry-powders-sachets": "Illustration of a sachet and free-flowing powder",
};

export const EXPERTISE_CAPABILITIES = [
  "Development & optimization",
  "Analytical strategy",
  "Stability approach",
  "Transfer-ready deliverables",
] as const;

/** Custom PNG graphics — full image visible, no crop, maximized in card */
const graphicImageSlugs = new Set([
  "tablets",
  "capsules",
  "injectables",
  "semi-solids",
  "liquid-orals",
  "dry-powders-sachets",
]);

export type ExpertiseImageLayout = "photo" | "graphic";

/** Panel tone behind graphic images (letterboxing only, image never cropped) */
export type GraphicPanelTone = "dark" | "light";

const graphicPanelToneBySlug: Record<string, GraphicPanelTone> = {
  tablets: "dark",
  capsules: "light",
  injectables: "light",
  "semi-solids": "light",
  "liquid-orals": "light",
  "dry-powders-sachets": "light",
};

export type ExpertiseItem = DosageForm & {
  image: string;
  index: number;
  imageLayout: ExpertiseImageLayout;
  graphicPanelTone: GraphicPanelTone | null;
};

function getImageLayout(slug: string): ExpertiseImageLayout {
  return graphicImageSlugs.has(slug) ? "graphic" : "photo";
}

export function getExpertiseImage(slug: string): string {
  return expertiseImageBySlug[slug] ?? EXPERTISE_IMAGE_FALLBACK;
}

export const expertiseItems: ExpertiseItem[] = dosageForms.map((form, index) => {
  const imageLayout = getImageLayout(form.slug);
  return {
    ...form,
    image: getExpertiseImage(form.slug),
    index,
    imageLayout,
    graphicPanelTone:
      imageLayout === "graphic"
        ? (graphicPanelToneBySlug[form.slug] ?? "light")
        : null,
  };
});
