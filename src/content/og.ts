import { blogPostIndex } from "@/content/blog";
import { dosageFormPages, dosageFormPath } from "@/content/dosage-forms";
import { servicePagePath, servicePages } from "@/content/services";

/*
 * The social image of each page: the headline on it, and the picture next to the headline.
 * The images are drawn once, when the site is built (src/app/og/[...path]/route.tsx), so a link shared on
 * WhatsApp, LinkedIn or in a chat shows its picture at once. A page that is not listed uses the homepage image.
 */
export type OgPhoto = "tablet" | "capsule" | "injectable" | "semi-solid" | "liquid-oral" | "dry-powder";
export type OgCard = { headline: string; photo: OgPhoto };

const card = (headline: string, photo: OgPhoto = "tablet"): OgCard => ({ headline, photo });

export const ogCards: Record<string, OgCard> = {
  "/": card("Pharmaceutical product development for generic pharma"),
  "/services": card("Pharmaceutical development services", "capsule"),
  "/dosage-forms": card("Dosage form development: tablets to injectables", "injectable"),
  "/how-we-work": card("How a development project runs", "capsule"),
  "/sample-documents": card("Sample document structures"),
  "/quality": card("Quality and data integrity approach", "injectable"),
  "/about": card("About Noralix Labs"),
  "/blog": card("Pharmaceutical development guides", "capsule"),
  "/rfq": card("Request a quote from Noralix Labs"),
  "/contact": card("Contact Noralix Labs"),
  ...Object.fromEntries(servicePages.map((service) => [servicePagePath(service.slug), card(service.h1)])),
  ...Object.fromEntries(dosageFormPages.map((page) => [dosageFormPath(page.slug), card(page.h1, page.formId)])),
  ...Object.fromEntries(blogPostIndex.map((post) => [`/blog/${post.slug}`, card(post.meta.h1, "capsule")])),
};

/** "/services/stability-studies" → "/og/services/stability-studies.png" */
export function ogImagePath(path: string): string {
  return `/og${path === "/" || !(path in ogCards) ? "/home" : path}.png`;
}
