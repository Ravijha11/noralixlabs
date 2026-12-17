/*
 * The email a visitor receives after sending the quote form or the contact form: "we have received it".
 *
 * It says the same as the "received" page of the site and nothing more: the reference, what happens
 * next, and the choices the visitor made. No response time is promised (claims register).
 *
 * Only the fixed choices are repeated (dosage form, stage, markets, services). What the visitor typed
 * freely (description, timeline, company, other markets) is not: this email goes to whatever address
 * was entered in the form, so repeating free text would let a stranger use the form to send their own
 * words to someone else from our address. The name is used in the greeting only when it cannot be
 * read as a web address.
 */
import { RFQ_DOSAGE_FORM_LABELS, RFQ_MARKETS, RFQ_PROJECT_STAGE_LABELS, RFQ_SERVICES } from "../lib/inquiry-options.ts";
import type { ContactSubmission, RfqSubmission } from "../lib/inquiries.ts";
import {
  FONT,
  INK,
  NAVY,
  SLATE,
  block,
  button,
  escapeHtml,
  factStrip,
  heading,
  oneLine,
  paragraph,
  section,
  shell,
  submittedAt,
  telHref,
  textFields,
  withReference,
  type Field,
  type Mail,
} from "./layout.ts";

/** Facts about Noralix shown in the email. A missing phone is left out. */
export type Sender = {
  legalName: string;
  /** For example "https://www.noralixlabs.com". */
  siteUrl: string;
  phone: string | null;
};

type Step = { title: string; detail: string };
type Layout = {
  title: string;
  label: string;
  name: string;
  lead: string;
  steps: Step[];
  summaryTitle: string;
  summary: Field[];
  /** Said under the summary about what is not repeated. */
  summaryNote: string;
  nextTitle: string;
  next: string;
  action?: { href: string; label: string };
  formPath: string;
  createdAt: Date;
  reference?: string;
  sender: Sender;
};

/** A name is greeted only when no part of it looks like a web address ("www.example.com"). */
const greeting = (name: string) => (/\.\S/.test(name) ? "Thank you." : `Thank you, ${oneLine(name, 80)}.`);

function renderConfirmation(layout: Layout): Mail {
  const timestamp = submittedAt(layout.createdAt);
  const host = layout.sender.siteUrl.replace(/^https?:\/\/(www\.)?/, "");
  const facts = [...(layout.reference ? [{ label: "Your reference", value: layout.reference }] : []), { label: "Received", value: timestamp }];
  const hello = greeting(layout.name);
  const reach = `Reply to this email${layout.reference ? " and mention your reference" : ""}${layout.sender.phone ? `, or call ${layout.sender.phone}` : ""}.`;

  const steps = layout.steps.length
    ? block(
        heading("What happens next") +
          `
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-top:2px solid ${NAVY}">${layout.steps
          .map(
            (step, index) => `
          <tr>
            <td width="36" style="width:36px;padding:10px 0 4px;vertical-align:top">
              <div style="width:24px;height:24px;border-radius:12px;background:${NAVY};font-family:${FONT};font-size:13px;line-height:24px;font-weight:700;color:#ffffff;text-align:center">${index + 1}</div>
            </td>
            <td style="padding:10px 0 4px;vertical-align:top;font-family:${FONT};font-size:15px;line-height:22px;color:${INK}">
              <strong style="color:${NAVY}">${escapeHtml(step.title)}</strong><br />
              <span style="color:${SLATE}">${escapeHtml(step.detail)}</span>
            </td>
          </tr>`,
          )
          .join("")}
        </table>`,
      )
    : "";
  const call = layout.sender.phone
    ? `, or call <a href="${escapeHtml(telHref(layout.sender.phone))}" style="color:${NAVY};font-weight:600;text-decoration:underline;white-space:nowrap">${escapeHtml(layout.sender.phone)}</a>`
    : "";

  const body =
    block(`
        <div class="name" style="font-family:${FONT};font-size:24px;line-height:30px;font-weight:700;color:${NAVY}">${escapeHtml(hello)}</div>${paragraph(escapeHtml(layout.lead), "margin-top:6px")}`) +
    block(factStrip(facts)) +
    steps +
    section({ title: layout.summaryTitle, fields: layout.summary }) +
    block(paragraph(escapeHtml(layout.summaryNote), `font-size:13px;line-height:20px;color:${SLATE}`), "10px 28px 0") +
    block(
      heading(layout.nextTitle) +
        paragraph(`${escapeHtml(layout.next)} To add something, reply to this email${layout.reference ? " and mention your reference" : ""}${call}.`) +
        (layout.action ? button(layout.action.href, layout.action.label) : ""),
    );

  const html = shell({
    title: layout.title,
    label: layout.label,
    preview: `${layout.reference ? `Reference ${layout.reference}. ` : ""}${layout.lead}`,
    body,
    footer: `${escapeHtml(layout.sender.legalName)} · <a href="${escapeHtml(layout.sender.siteUrl)}" style="color:inherit;text-decoration:underline">${escapeHtml(host)}</a><br />
          You are receiving this email because this address was entered in the form at ${escapeHtml(host + layout.formPath)}. If that was not you, you can ignore it.`,
  });

  const text = [
    hello,
    layout.lead,
    "",
    ...(layout.reference ? [`Your reference\n${layout.reference}`, ""] : []),
    `Received\n${timestamp}`,
    "",
    ...(layout.steps.length ? ["WHAT HAPPENS NEXT", ...layout.steps.map((step, index) => `${index + 1}. ${step.title}. ${step.detail}`), ""] : []),
    layout.summaryTitle.toUpperCase(),
    textFields(layout.summary),
    "",
    layout.summaryNote,
    "",
    layout.nextTitle.toUpperCase(),
    `${layout.next} To add something: ${reach}`,
    ...(layout.action ? [`${layout.action.label}: ${layout.action.href}`] : []),
    "",
    `${layout.sender.legalName}, ${host}`,
    `You are receiving this email because this address was entered in the form at ${host}${layout.formPath}. If that was not you, you can ignore it.`,
  ].join("\n");

  return { html, text };
}

export const rfqConfirmationSubject = (reference?: string) => withReference("We have received your quote request", reference);
export const contactConfirmationSubject = (reference?: string) => withReference("We have received your message", reference);

type Sent = { createdAt: Date; reference?: string };

/** After the quote form. The steps and the "while you wait" words are those of /rfq/sent. */
export function renderRfqConfirmation(payload: RfqSubmission & Sent, sender: Sender) {
  const label = <T extends { value: string; label: string }>(options: readonly T[], chosen: string) =>
    options.find((option) => option.value === chosen)?.label ?? chosen;
  const markets = payload.markets.map((market) => label(RFQ_MARKETS, market));
  if (payload.otherMarkets) markets.push(markets.length ? "and the other markets you named" : "The markets you named");

  return renderConfirmation({
    title: "We have received your quote request",
    label: "Request received",
    name: payload.name,
    lead: "We have received your quote request. You do not need to send the form again.",
    steps: [
      { title: "We read your request", detail: "The dosage form, the stage, the markets and your description." },
      { title: "We reply by email", detail: "To the work email you gave, with a proposed scope or with questions." },
      { title: "You receive a written proposal", detail: "Scope and deliverables, timeline and key milestones." },
    ],
    summaryTitle: "Your request",
    summary: [
      { label: "Dosage form", value: RFQ_DOSAGE_FORM_LABELS[payload.dosageForm] ?? payload.dosageForm },
      { label: "Project stage", value: RFQ_PROJECT_STAGE_LABELS[payload.projectStage] ?? payload.projectStage },
      { label: "Target markets", value: markets.join(", ") },
      { label: "Services", value: payload.services.map((service) => label(RFQ_SERVICES, service)).join(", ") },
    ],
    summaryNote: "Your description and the other details you typed are with our team. They are not repeated in this email.",
    nextTitle: "While you wait",
    next: "You do not need to prepare files yet. Once we have replied, we agree how you send specifications or existing data.",
    action: { href: `${sender.siteUrl}/how-we-work`, label: "See how a project runs" },
    formPath: "/rfq",
    createdAt: payload.createdAt,
    reference: payload.reference,
    sender,
  });
}

/** After the contact form. The words are those of /contact/sent. */
export function renderContactConfirmation(payload: ContactSubmission & Sent, sender: Sender) {
  return renderConfirmation({
    title: "We have received your message",
    label: "Message received",
    name: payload.name,
    lead: "We have received your message and will reply to this email address. You do not need to send the form again.",
    steps: [],
    summaryTitle: "Your message",
    summary: [
      { label: "Project stage", value: payload.projectStage },
      { label: "Service interest", value: payload.interest },
    ],
    summaryNote: "The message you typed is with our team. It is not repeated in this email.",
    nextTitle: "While you wait",
    next: "If you already know the dosage form, the stage and the markets, a quote request gives us what we need to propose a scope.",
    action: { href: `${sender.siteUrl}/rfq`, label: "Request a quote" },
    formPath: "/contact",
    createdAt: payload.createdAt,
    reference: payload.reference,
    sender,
  });
}
