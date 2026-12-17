/*
 * The email the Noralix team receives when a visitor sends the contact form or the quote form.
 *
 * Built for an inbox: the subject names the sender, the first lines say who wrote and about what,
 * one button starts the reply, and every answer is shown in words. Tables and inline styles only,
 * because email programs ignore most other CSS. A plain-text copy is sent with it.
 * Everything a visitor typed is escaped before it goes into the HTML.
 */
import { getCountry } from "../content/countries.ts";
import { RFQ_DOSAGE_FORM_LABELS, RFQ_MARKETS, RFQ_PROJECT_STAGE_LABELS, RFQ_SERVICES } from "../lib/inquiry-options.ts";
import type { ContactSubmission, RfqSubmission } from "../lib/inquiries.ts";

type Notification = { html: string; text: string };
type Field = { label: string; value: string; href?: string };
type Section = { title: string; fields: Field[] };
type Layout = {
  title: string;
  /** One line under the title: who wrote, and from where. */
  from: string;
  /** Shown by inbox lists after the subject. */
  preview: string;
  replyTo: string;
  replyName: string;
  replySubject: string;
  sections: Section[];
  messageLabel: string;
  message: string;
  /** Sections shown after the message. */
  closing?: Section[];
  source: string;
  createdAt: Date;
};

const NAVY = "#00205b";
const SLATE = "#44587a";
const LIME = "#d4e764";
const ICE = "#eef4f8";
const RULE = "#d9e3ec";
const FONT = "Arial,Helvetica,sans-serif";

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#39;",
    '"': "&quot;",
  })[character] ?? character);
}

function display(value: string) {
  return value || "Not provided";
}

/** One line of text that is safe in an email subject: no line breaks or control characters, and not too long. */
function oneLine(value: string, limit = 140) {
  const clean = value.replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, " ").replace(/\s+/g, " ").trim();
  return clean.length > limit ? `${clean.slice(0, limit - 1).trimEnd()}…` : clean;
}

function submittedAt(createdAt: Date) {
  const date = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(createdAt);
  const time = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(createdAt);
  return `${date}, ${time} IST`;
}

const mailto = (email: string, subject: string) => `mailto:${encodeURIComponent(email).replace(/%40/g, "@")}?subject=${encodeURIComponent(subject)}`;
const emailField = (email: string, subject: string): Field => ({ label: "Email", value: email, href: email ? mailto(email, subject) : undefined });
const phoneField = (phone: string): Field => ({ label: "Phone", value: phone, href: phone ? `tel:${phone.replace(/[^+\d]/g, "")}` : undefined });

function renderNotification(layout: Layout): Notification {
  const timestamp = submittedAt(layout.createdAt);
  const row = ({ label, value, href }: Field) => {
    const shown = escapeHtml(display(value));
    const content = !value
      ? `<span style="color:#7a8aa3">${shown}</span>`
      : href
        ? `<a href="${escapeHtml(href)}" style="color:${NAVY};text-decoration:underline">${shown}</a>`
        : shown;
    return `
          <tr>
            <td style="padding:7px 16px 7px 0;font-family:${FONT};font-size:13px;line-height:1.5;color:${SLATE};vertical-align:top;width:132px">${escapeHtml(label)}</td>
            <td style="padding:7px 0;font-family:${FONT};font-size:15px;line-height:1.5;color:${NAVY};font-weight:600;vertical-align:top;word-break:break-word">${content}</td>
          </tr>`;
  };
  const section = ({ title, fields }: Section) => `
      <tr><td style="padding:22px 32px 0">
        <div style="font-family:${FONT};font-size:17px;line-height:1.3;font-weight:700;color:${NAVY};padding:0 0 8px;border-bottom:1px solid ${RULE}">${escapeHtml(title)}</div>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:6px">${fields.map(row).join("")}
        </table>
      </td></tr>`;
  const safeMessage = escapeHtml(display(layout.message)).replace(/\n/g, "<br />");
  const closing = layout.closing ?? [];
  const replyHref = escapeHtml(mailto(layout.replyTo, layout.replySubject));

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(layout.title)}</title>
</head>
<body style="margin:0;padding:0;background:${ICE};font-family:${FONT};color:${NAVY}">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escapeHtml(layout.preview)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:${ICE}">
    <tr><td align="center" style="padding:24px 12px">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:640px;background:#ffffff;border-radius:16px;overflow:hidden">
      <tr><td style="padding:28px 32px;background:${NAVY}">
        <div style="font-family:${FONT};font-size:13px;line-height:1.4;font-weight:700;color:${LIME}">Noralix Labs website</div>
        <div style="margin-top:6px;font-family:${FONT};font-size:26px;line-height:1.25;font-weight:700;color:#ffffff">${escapeHtml(layout.title)}</div>
        <div style="margin-top:8px;font-family:${FONT};font-size:15px;line-height:1.5;color:#dbe6f3">${escapeHtml(layout.from)}</div>
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-top:18px"><tr>
          <td style="background:${LIME};border-radius:999px">
            <a href="${replyHref}" style="display:inline-block;padding:11px 22px;font-family:${FONT};font-size:15px;line-height:1.2;font-weight:700;color:${NAVY};text-decoration:none">Reply to ${escapeHtml(layout.replyName)}</a>
          </td>
        </tr></table>
      </td></tr>${layout.sections.map(section).join("")}
      <tr><td style="padding:22px 32px 0">
        <div style="font-family:${FONT};font-size:17px;line-height:1.3;font-weight:700;color:${NAVY};padding:0 0 10px">${escapeHtml(layout.messageLabel)}</div>
        <div style="padding:16px 18px;background:${ICE};border-radius:12px;font-family:${FONT};font-size:15px;line-height:1.65;color:${NAVY};word-break:break-word">${safeMessage}</div>
      </td></tr>${closing.map(section).join("")}
      <tr><td style="padding:24px 32px 28px">
        <div style="padding-top:16px;border-top:1px solid ${RULE};font-family:${FONT};font-size:13px;line-height:1.6;color:${SLATE}">
          Received ${escapeHtml(timestamp)}, from ${escapeHtml(layout.source)}.<br />
          Replying to this email writes to ${escapeHtml(layout.replyTo)}.
        </div>
      </td></tr>
    </table>
    </td></tr>
  </table>
</body>
</html>`;

  const textFields = (fields: Field[]) => fields.map(({ label, value }) => `${label}\n${display(value)}`).join("\n\n");
  const text = [
    "NORALIX LABS WEBSITE",
    layout.title.toUpperCase(),
    layout.from,
    "",
    ...layout.sections.flatMap(({ title, fields }) => [title.toUpperCase(), textFields(fields), ""]),
    layout.messageLabel.toUpperCase(),
    display(layout.message),
    "",
    ...closing.flatMap(({ title, fields }) => [title.toUpperCase(), textFields(fields), ""]),
    `Received ${timestamp}, from ${layout.source}.`,
    `Replying to this email writes to ${layout.replyTo}.`,
  ].join("\n");

  return { html, text };
}

const REPLY_SUBJECT = "Your enquiry to Noralix Labs";

export function contactSubject(payload: Pick<ContactSubmission, "name" | "company">) {
  return oneLine(`Contact message: ${payload.name}${payload.company ? `, ${payload.company}` : ""}`);
}

export function rfqSubject(payload: Pick<RfqSubmission, "name" | "company" | "dosageForm">) {
  const dosageForm = RFQ_DOSAGE_FORM_LABELS[payload.dosageForm] ?? payload.dosageForm;
  return oneLine(`Quote request: ${payload.company}, ${dosageForm} (${payload.name})`);
}

export function renderContactNotification(payload: ContactSubmission & { createdAt: Date }) {
  return renderNotification({
    title: "New contact message",
    from: oneLine(`From ${payload.name}${payload.company ? `, ${payload.company}` : ""}`, 200),
    preview: oneLine(`${payload.interest || payload.projectStage}: ${payload.message}`, 160),
    replyTo: payload.email,
    replyName: oneLine(payload.name, 60),
    replySubject: REPLY_SUBJECT,
    sections: [
      {
        title: "Contact",
        fields: [
          { label: "Name", value: payload.name },
          emailField(payload.email, REPLY_SUBJECT),
          { label: "Company", value: payload.company },
          phoneField(payload.phone),
        ],
      },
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
    source: "the contact form at noralixlabs.com/contact",
    createdAt: payload.createdAt,
  });
}

/** The quote request, in the order of the form's three steps: product, need, contact. */
export function renderRfqNotification(payload: RfqSubmission & { createdAt: Date }) {
  const label = <T extends { value: string; label: string }>(options: readonly T[], chosen: string) =>
    options.find((option) => option.value === chosen)?.label ?? chosen;
  const markets = [...payload.markets.map((market) => label(RFQ_MARKETS, market)), payload.otherMarkets].filter(Boolean).join(", ");
  const services = payload.services.map((service) => label(RFQ_SERVICES, service)).join(", ");
  const dosageForm = RFQ_DOSAGE_FORM_LABELS[payload.dosageForm] ?? payload.dosageForm;
  const country = getCountry(payload.country)?.name ?? payload.country;

  return renderNotification({
    title: "New quote request",
    from: oneLine(`From ${payload.name}, ${payload.company} (${country})`, 200),
    preview: oneLine(`${dosageForm}. ${services}. Markets: ${markets}.`, 160),
    replyTo: payload.email,
    replyName: oneLine(payload.name, 60),
    replySubject: REPLY_SUBJECT,
    sections: [
      {
        title: "1. Product",
        fields: [
          { label: "Dosage form", value: dosageForm },
          { label: "Project stage", value: RFQ_PROJECT_STAGE_LABELS[payload.projectStage] ?? payload.projectStage },
          { label: "Target markets", value: markets },
        ],
      },
      {
        title: "2. Need",
        fields: [
          { label: "Services", value: services },
          { label: "Desired timeline", value: payload.timeline },
        ],
      },
    ],
    messageLabel: "What they need",
    message: payload.requirements,
    closing: [
      {
        title: "3. Contact",
        fields: [
          { label: "Name", value: payload.name },
          emailField(payload.email, REPLY_SUBJECT),
          { label: "Company", value: payload.company },
          { label: "Country", value: country },
          phoneField(payload.phone),
        ],
      },
    ],
    source: "the quote form at noralixlabs.com/rfq",
    createdAt: payload.createdAt,
  });
}
