/*
 * Analytics events of the redesign. No event carries personal data: only fixed answers
 * (a dosage form, a stage, a list of services or markets), a step number, or the kind of link.
 * Nothing a visitor types (name, email, company, phone, description, other markets) is ever sent.
 * The types below fix the names of the fields. The values of the quote form come from its fixed lists
 * (src/lib/inquiry-options.ts), joined with commas; the form's text fields are never read for an event.
 *
 * Events are put in Google's dataLayer. They are sent only when Google Analytics is switched on
 * (NEXT_PUBLIC_GA_MEASUREMENT_ID); without it they stay in the page and go nowhere.
 */
type MedicineForm = "tablet" | "capsule" | "injectable" | "semi-solid" | "liquid-oral" | "dry-powder";

export type AnalyticsEvents = {
  /** The visitor changed the first field of the quote form. */
  quote_started: { prefilled: boolean };
  /** A step of the quote form passed its checks and the next step opened. */
  quote_step_finished: { step: 1 | 2; step_name: "product" | "need" };
  /** The server accepted the quote request. */
  quote_sent: { dosage_form: string; project_stage: string; services: string; markets: string };
  /** The medicine on a page was opened to show its parts. */
  medicine_opened: { dosage_form: MedicineForm };
  /** Another dosage form was chosen in the medicine. */
  form_chosen: { dosage_form: MedicineForm };
  /** A phone, WhatsApp or email link of Noralix was clicked. */
  contact_clicked: { method: "phone" | "whatsapp" | "email"; location: "header" | "footer" | "page" };
  /** The contact form was sent. Same event as before the redesign. */
  generate_lead: { event_category: "Contact Form"; event_label: "Pharmaceutical Development Inquiry"; value: 1 };
};

type DataLayerWindow = Window & { dataLayer?: unknown[] };

export function track<Name extends keyof AnalyticsEvents>(name: Name, params: AnalyticsEvents[Name]) {
  if (typeof window === "undefined") return;
  const target = window as DataLayerWindow;
  target.dataLayer = target.dataLayer ?? [];
  // Google's tag reads the `arguments` object itself, so this small function must stay a plain function.
  const gtag = function () {
    // eslint-disable-next-line prefer-rest-params
    target.dataLayer?.push(arguments);
  } as (...args: unknown[]) => void;
  gtag("event", name, params);
}
