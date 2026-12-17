/*
 * The email the Noralix team receives when a visitor sends the contact form or the quote form.
 *
 * Built for an inbox, and read mostly in Gmail on a phone: the subject names the sender, the first
 * lines say who wrote and how to reach them, one button starts the reply, the visitor's own words
 * come next, and the project answers follow in one short table. Kept short on purpose: the contact
 * details are shown once, at the top, and not repeated in a section of their own (the plain-text
 * copy still lists them). White background, the logo, one accent colour, no heavy blocks.
 * Layout is tables and inline styles, because email programs ignore most other CSS, and it fits a
 * narrow screen without relying on media queries (the few in <style> only tidy the edges).
 * A plain-text copy is sent with it.
 * Everything a visitor typed is escaped before it goes into the HTML.
 */
import { getCountry } from "../content/countries.ts";
import { RFQ_DOSAGE_FORM_LABELS, RFQ_MARKETS, RFQ_PROJECT_STAGE_LABELS, RFQ_SERVICES } from "../lib/inquiry-options.ts";
import type { ContactSubmission, RfqSubmission } from "../lib/inquiries.ts";

type Notification = { html: string; text: string };
type Field = { label: string; value: string; href?: string };
/** A section marked textOnly is left out of the HTML email and kept in the plain-text copy. */
type Section = { title: string; fields: Field[]; textOnly?: boolean };
type Layout = {
  title: string;
  /** One line for the plain-text copy: who wrote, and from where. */
  from: string;
  /** The sender, shown large, and the line under it (company, country). */
  senderName: string;
  senderDetail: string;
  /** Shown as a link under the sender's name, when a number was given. */
  phone: string;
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
const INK = "#16233b";
const SLATE = "#5b6b84";
const FAINT = "#8a97ab";
const LIME = "#c5dc3f";
const PAGE = "#f3f5f8";
const RULE = "#e4e9f0";
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const LOGO = "https://www.noralixlabs.com/logo.png";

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
  const row = ({ label, value, href }: Field, index: number) => {
    const shown = escapeHtml(display(value));
    const content = !value
      ? `<span style="color:${FAINT}">${shown}</span>`
      : href
        ? `<a href="${escapeHtml(href)}" style="color:${NAVY};text-decoration:underline">${shown}</a>`
        : shown;
    const line = index ? `border-top:1px solid ${RULE};` : "";
    return `
          <tr>
            <td width="112" style="width:112px;padding:8px 12px 8px 0;${line}font-family:${FONT};font-size:13px;line-height:20px;color:${SLATE};vertical-align:top">${escapeHtml(label)}</td>
            <td style="padding:8px 0;${line}font-family:${FONT};font-size:15px;line-height:20px;color:${INK};vertical-align:top;word-break:break-word">${content}</td>
          </tr>`;
  };
  const section = ({ title, fields }: Section) => `
      <tr><td class="pad" style="padding:20px 28px 0">
        <div style="font-family:${FONT};font-size:12px;line-height:16px;font-weight:700;letter-spacing:0.6px;color:${NAVY};padding:0 0 4px">${escapeHtml(title)}</div>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-top:2px solid ${NAVY}">${fields.map(row).join("")}
        </table>
      </td></tr>`;
  const safeMessage = escapeHtml(display(layout.message)).replace(/\n/g, "<br />");
  const closing = layout.closing ?? [];
  const replyHref = escapeHtml(mailto(layout.replyTo, layout.replySubject));
  const phoneDigits = layout.phone.replace(/[^+\d]/g, "");
  const link = (href: string, shown: string) =>
    `<span style="display:inline-block;margin-right:14px"><a href="${escapeHtml(href)}" style="color:${NAVY};text-decoration:underline">${escapeHtml(shown)}</a></span>`;
  const reach = [link(mailto(layout.replyTo, layout.replySubject), layout.replyTo), phoneDigits ? link(`tel:${phoneDigits}`, layout.phone) : ""].join("");
  const shownSections = [...layout.sections, ...closing].filter((item) => !item.textOnly);

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="light" />
<meta name="supported-color-schemes" content="light" />
<title>${escapeHtml(layout.title)}</title>
<style>
  @media (max-width: 520px) {
    .wrap { padding: 0 !important; }
    .card { border-radius: 0 !important; border-left: 0 !important; border-right: 0 !important; }
    .pad { padding-left: 20px !important; padding-right: 20px !important; }
    .name { font-size: 22px !important; line-height: 28px !important; }
    .reply { display: block !important; text-align: center !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:${PAGE};font-family:${FONT};color:${INK};-webkit-text-size-adjust:100%">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escapeHtml(layout.preview)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:${PAGE}">
    <tr><td class="wrap" align="center" style="padding:20px 12px">
    <table class="card" role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background:#ffffff;border:1px solid ${RULE};border-radius:14px">
      <tr><td class="pad" style="padding:18px 28px 14px;border-bottom:1px solid ${RULE}">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr>
          <td style="vertical-align:middle"><img src="${LOGO}" width="117" height="36" alt="Noralix Labs" style="display:block;border:0;outline:none;height:36px;width:117px;font-family:${FONT};font-size:16px;font-weight:700;color:${NAVY}" /></td>
          <td align="right" style="vertical-align:middle;font-family:${FONT};font-size:13px;line-height:18px;color:${SLATE}">${escapeHtml(layout.title)}</td>
        </tr></table>
      </td></tr>
      <tr><td class="pad" style="padding:20px 28px 0">
        <div class="name" style="font-family:${FONT};font-size:24px;line-height:30px;font-weight:700;color:${NAVY}">${escapeHtml(layout.senderName)}</div>
        <div style="margin-top:2px;font-family:${FONT};font-size:15px;line-height:22px;color:${SLATE}">${escapeHtml(layout.senderDetail)}</div>
        <div style="margin-top:4px;font-family:${FONT};font-size:14px;line-height:22px;color:${NAVY};word-break:break-word">${reach}</div>
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-top:14px"><tr>
          <td style="background:${NAVY};border-radius:8px">
            <a class="reply" href="${replyHref}" style="display:inline-block;padding:11px 22px;font-family:${FONT};font-size:15px;line-height:20px;font-weight:600;color:#ffffff;text-decoration:none">Reply to ${escapeHtml(layout.replyName)}</a>
          </td>
        </tr></table>
      </td></tr>
      <tr><td class="pad" style="padding:20px 28px 0">
        <div style="font-family:${FONT};font-size:12px;line-height:16px;font-weight:700;letter-spacing:0.6px;color:${NAVY};padding:0 0 8px">${escapeHtml(layout.messageLabel)}</div>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr>
          <td width="3" style="width:3px;background:${LIME};border-radius:3px;font-size:0;line-height:0">&nbsp;</td>
          <td style="padding:1px 0 1px 14px;font-family:${FONT};font-size:15px;line-height:23px;color:${INK};word-break:break-word">${safeMessage}</td>
        </tr></table>
      </td></tr>${shownSections.map(section).join("")}
      <tr><td class="pad" style="padding:20px 28px 20px">
        <div style="padding-top:12px;border-top:1px solid ${RULE};font-family:${FONT};font-size:12px;line-height:18px;color:${FAINT}">
          Received ${escapeHtml(timestamp)}, from ${escapeHtml(layout.source)}.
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
    senderName: oneLine(payload.name, 80),
    senderDetail: oneLine(payload.company || "No company given", 120),
    phone: payload.phone,
    preview: oneLine(`${payload.interest || payload.projectStage}: ${payload.message}`, 160),
    replyTo: payload.email,
    replyName: oneLine(payload.name, 60),
    replySubject: REPLY_SUBJECT,
    sections: [
      {
        title: "Contact",
        textOnly: true,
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
    senderName: oneLine(payload.name, 80),
    senderDetail: oneLine(`${payload.company}, ${country}`, 160),
    phone: payload.phone,
    preview: oneLine(`${dosageForm}. ${services}. Markets: ${markets}.`, 160),
    replyTo: payload.email,
    replyName: oneLine(payload.name, 60),
    replySubject: REPLY_SUBJECT,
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
        textOnly: true,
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
