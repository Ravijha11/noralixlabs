import { dosageFormPages, dosageFormPath } from "@/content/dosage-forms";
import { servicePagePath, servicePages } from "@/content/services";

/*
 * Facts about the company that appear in the header, footer and contact actions.
 *
 * Rule (claims register): a value is shown only when it is real and approved.
 * `null` means "not supplied yet", and the part of the page that would show it is left out.
 * Never put a placeholder here. Open items are listed in docs/redesign/OWNER_INPUTS.md, section 1.
 */
export type SiteFacts = {
  /** Register G15. */
  legalName: string;
  shortName: string;
  /** Company registration number. Owner input 1.5. */
  cin: string | null;
  /** Registered address, one string per line. Owner input 1.4. */
  address: string[] | null;
  /** With country code, as it should be read: "+91 ...". Owner input 1.1. */
  phone: string | null;
  /** Digits only, with country code, for a wa.me link. Owner input 1.2. */
  whatsapp: string | null;
  /** Public enquiry address. Owner input 1.3. */
  email: string | null;
};

export const site: SiteFacts = {
  legalName: "Noralix Labs Pvt Ltd",
  shortName: "Noralix Labs",
  cin: null,
  address: null,
  // No phone number on the site: the owner asked for enquiries by email and the quote form only (19 Dec 2026).
  phone: null,
  whatsapp: null,
  email: "noralixl@zohomail.in",
};

export type ContactAction = { kind: "phone" | "whatsapp" | "email"; label: string; href: string; text: string };

/** The direct contact actions that have a real value. Empty until the owner supplies them. */
export function contactActions(facts: SiteFacts = site): ContactAction[] {
  const actions: ContactAction[] = [];
  if (facts.phone) actions.push({ kind: "phone", label: "Phone", href: `tel:${facts.phone.replace(/[^+\d]/g, "")}`, text: facts.phone });
  if (facts.whatsapp) actions.push({ kind: "whatsapp", label: "WhatsApp", href: `https://wa.me/${facts.whatsapp.replace(/\D/g, "")}`, text: "Message us on WhatsApp" });
  if (facts.email) actions.push({ kind: "email", label: "Email", href: `mailto:${facts.email}`, text: facts.email });
  return actions;
}

export type NavLink = { href: string; label: string };

export const serviceLinks: NavLink[] = servicePages.map((service) => ({ href: servicePagePath(service.slug), label: service.name }));

export const dosageFormLinks: NavLink[] = dosageFormPages.map((page) => ({ href: dosageFormPath(page.slug), label: page.name }));

export const pageLinks: NavLink[] = [
  { href: "/quality", label: "Quality" },
  { href: "/blog", label: "Guides" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/** Pages that are linked from the footer and from other pages, but not from the header. */
export const moreLinks: NavLink[] = [
  { href: "/how-we-work", label: "How we work" },
  { href: "/sample-documents", label: "Sample documents" },
];

export const quoteLink: NavLink = { href: "/rfq", label: "Request a quote" };
