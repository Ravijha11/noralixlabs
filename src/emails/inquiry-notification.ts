/*
 * The email the Noralix team receives when a visitor sends the contact form or the quote form.
 *
 * Read mostly in Gmail on a phone. The subject names the sender and carries the reference; the top
 * says who wrote, with one button that starts the reply; then come the reference and the time, every
 * project answer in words, the visitor's own description, and the full contact details.
 * Nothing the visitor entered is left out. The frame and the parts are in layout.ts.
 * A plain-text copy is sent with it. Everything a visitor typed is escaped before it goes into the HTML.
 */
import { getCountry } from "../content/countries.ts";
import { RFQ_DOSAGE_FORM_LABELS, RFQ_MARKETS, RFQ_PROJECT_STAGE_LABELS, RFQ_SERVICES } from "../lib/inquiry-options.ts";
import type { ContactSubmission, RfqSubmission } from "../lib/inquiries.ts";
import {
  FONT,
  NAVY,
  SLATE,
  block,
  button,
  display,
  emailField,
  escapeHtml,
  factStrip,
  heading,
  mailto,
  oneLine,
  phoneField,
  quoted,
  section,
  shell,
  submittedAt,
  telHref,
  textFields,
  withReference,
  type Mail,
  type Section,
} from "./layout.ts";

type Layout = {
  title: string;
  /** One line for the plain-text copy: who wrote, and from where. */
  from: string;
  /** The sender, shown large, and the line under it (company, country). */
  senderName: string;
  senderDetail: string;
  /** A phone link under the reply button, when a number was given. */
  phone: string;
  /** Shown by inbox lists after the subject. */
  preview: string;
  replyTo: string;
  replyName: string;
  replySubject: string;
  /** The project answers, shown before the visitor's words. */
  sections: Section[];
  messageLabel: string;
  message: string;
  /** Sections shown after the visitor's words. */
  closing: Section[];
  source: string;
  createdAt: Date;
  /** The number both sides can quote. Left out when the caller has none. */
  reference?: string;
};

function renderNotification(layout: Layout): Mail {
  const timestamp = submittedAt(layout.createdAt);
  const safeMessage = escapeHtml(display(layout.message)).replace(/\n/g, "<br />");
  const call = layout.phone.replace(/[^+\d]/g, "")
    ? `
        <div style="margin-top:12px;font-family:${FONT};font-size:14px;line-height:20px;color:${SLATE}">or call <a href="${escapeHtml(telHref(layout.phone))}" style="color:${NAVY};font-weight:600;text-decoration:underline">${escapeHtml(layout.phone)}</a></div>`
    : "";
  const facts = [...(layout.reference ? [{ label: "Reference", value: layout.reference }] : []), { label: "Received", value: timestamp }];

  const body =
    block(`
        <div class="name" style="font-family:${FONT};font-size:24px;line-height:30px;font-weight:700;color:${NAVY}">${escapeHtml(layout.senderName)}</div>
        <div style="margin-top:2px;font-family:${FONT};font-size:15px;line-height:22px;color:${SLATE}">${escapeHtml(layout.senderDetail)}</div>${button(mailto(layout.replyTo, layout.replySubject), `Reply to ${layout.replyName}`)}${call}`) +
    block(factStrip(facts)) +
    layout.sections.map(section).join("") +
    block(heading(layout.messageLabel) + quoted(safeMessage)) +
    layout.closing.map(section).join("");

  const html = shell({
    title: layout.title,
    label: layout.title,
    preview: layout.preview,
    body,
    footer: `Received ${escapeHtml(timestamp)}, from ${escapeHtml(layout.source)}.<br />
          Replying to this email writes to ${escapeHtml(layout.replyTo)}.`,
  });

  const text = [
    "NORALIX LABS WEBSITE",
    layout.title.toUpperCase(),
    layout.from,
    "",
    ...(layout.reference ? [`Reference\n${layout.reference}`, ""] : []),
    ...layout.sections.flatMap(({ title, fields }) => [title.toUpperCase(), textFields(fields), ""]),
    layout.messageLabel.toUpperCase(),
    display(layout.message),
    "",
    ...layout.closing.flatMap(({ title, fields }) => [title.toUpperCase(), textFields(fields), ""]),
    `Received ${timestamp}, from ${layout.source}.`,
    `Replying to this email writes to ${layout.replyTo}.`,
  ].join("\n");

  return { html, text };
}

const REPLY_SUBJECT = "Your enquiry to Noralix Labs";
const replySubject = (reference?: string) => withReference(REPLY_SUBJECT, reference);

export function contactSubject(payload: Pick<ContactSubmission, "name" | "company">, reference?: string) {
  return withReference(oneLine(`Contact message: ${payload.name}${payload.company ? `, ${payload.company}` : ""}`), reference);
}

export function rfqSubject(payload: Pick<RfqSubmission, "name" | "company" | "dosageForm">, reference?: string) {
  const dosageForm = RFQ_DOSAGE_FORM_LABELS[payload.dosageForm] ?? payload.dosageForm;
  return withReference(oneLine(`Quote request: ${payload.company}, ${dosageForm} (${payload.name})`), reference);
}

type Sent = { createdAt: Date; reference?: string };

export function renderContactNotification(payload: ContactSubmission & Sent) {
  const subject = replySubject(payload.reference);
  return renderNotification({
    title: "New contact message",
    from: oneLine(`From ${payload.name}${payload.company ? `, ${payload.company}` : ""}`, 200),
    senderName: oneLine(payload.name, 80),
    senderDetail: oneLine(payload.company || "No company given", 120),
    phone: payload.phone,
    preview: oneLine(`${payload.interest || payload.projectStage}: ${payload.message}`, 160),
    replyTo: payload.email,
    replyName: oneLine(payload.name, 60),
    replySubject: subject,
    sections: [
      {
        title: "Project",
        fields: [
          { label: "Project stage", value: payload.projectStage },
          { label: "Service interest", value: payload.interest },
        ],
      },
    ],
    messageLabel: "Message",
    message: payload.message,
    closing: [
      {
        title: "Contact",
        fields: [
          { label: "Name", value: payload.name },
          { label: "Company", value: payload.company },
          emailField(payload.email, subject),
          phoneField(payload.phone),
        ],
      },
    ],
    source: "the contact form at noralixlabs.com/contact",
    createdAt: payload.createdAt,
    reference: payload.reference,
  });
}

/** The quote request: every answer of the form's three steps (product, need, contact). */
export function renderRfqNotification(payload: RfqSubmission & Sent) {
  const label = <T extends { value: string; label: string }>(options: readonly T[], chosen: string) =>
    options.find((option) => option.value === chosen)?.label ?? chosen;
  const markets = [...payload.markets.map((market) => label(RFQ_MARKETS, market)), payload.otherMarkets].filter(Boolean).join(", ");
  const services = payload.services.map((service) => label(RFQ_SERVICES, service)).join(", ");
  const dosageForm = RFQ_DOSAGE_FORM_LABELS[payload.dosageForm] ?? payload.dosageForm;
  const country = getCountry(payload.country)?.name ?? payload.country;
  const subject = replySubject(payload.reference);

  return renderNotification({
    title: "New quote request",
    from: oneLine(`From ${payload.name}, ${payload.company} (${country})`, 200),
    senderName: oneLine(payload.name, 80),
    senderDetail: oneLine(`${payload.company}, ${country}`, 160),
    phone: payload.phone,
    preview: oneLine(`${dosageForm}. ${services}. Markets: ${markets}.`, 160),
    replyTo: payload.email,
    replyName: oneLine(payload.name, 60),
    replySubject: subject,
    sections: [
      {
        title: "Project",
        fields: [
          { label: "Dosage form", value: dosageForm },
          { label: "Project stage", value: RFQ_PROJECT_STAGE_LABELS[payload.projectStage] ?? payload.projectStage },
          { label: "Target markets", value: markets },
          { label: "Services", value: services },
          { label: "Desired timeline", value: payload.timeline },
        ],
      },
    ],
    messageLabel: "What they need",
    message: payload.requirements,
    closing: [
      {
        title: "Contact",
        fields: [
          { label: "Name", value: payload.name },
          { label: "Company", value: payload.company },
          { label: "Country", value: country },
          emailField(payload.email, subject),
          phoneField(payload.phone),
        ],
      },
    ],
    source: "the quote form at noralixlabs.com/rfq",
    createdAt: payload.createdAt,
    reference: payload.reference,
  });
}
