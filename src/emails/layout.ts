/*
 * The shared frame and parts of every email the site sends.
 *
 * Built the way large senders build transactional email: one column, 600 px at most, real text for
 * everything that matters, one clear button, and a plain-text copy beside it. Layout is tables and
 * inline styles, because mail programs ignore most other CSS; the few rules in <style> only tidy
 * the edges on a phone and are not needed for the email to fit.
 * The logo travels inside the email (see logo.ts), so it shows at once instead of being fetched.
 * Everything a visitor typed must go through escapeHtml before it is placed in the HTML.
 */
import { LOGO_CID, LOGO_HEIGHT, LOGO_WIDTH } from "./logo.ts";

export const NAVY = "#00205b";
export const INK = "#16233b";
export const SLATE = "#5b6b84";
export const FAINT = "#8a97ab";
export const LIME = "#c5dc3f";
export const PAGE = "#f3f5f8";
export const RULE = "#e4e9f0";
export const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

export type Mail = { html: string; text: string };
export type Field = { label: string; value: string; href?: string };
export type Section = { title: string; fields: Field[] };

export function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#39;",
    '"': "&quot;",
  })[character] ?? character);
}

export function display(value: string) {
  return value || "Not provided";
}

/** One line of text that is safe in an email subject: no line breaks or control characters, and not too long. */
export function oneLine(value: string, limit = 140) {
  const clean = value.replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, " ").replace(/\s+/g, " ").trim();
  return clean.length > limit ? `${clean.slice(0, limit - 1).trimEnd()}…` : clean;
}

/** "17 December 2026, 12:00 IST" */
export function submittedAt(createdAt: Date) {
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

export const mailto = (email: string, subject: string) => `mailto:${encodeURIComponent(email).replace(/%40/g, "@")}?subject=${encodeURIComponent(subject)}`;
export const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, "")}`;
export const emailField = (email: string, subject: string): Field => ({ label: "Email", value: email, href: email ? mailto(email, subject) : undefined });
export const phoneField = (phone: string): Field => ({ label: "Phone", value: phone, href: phone ? telHref(phone) : undefined });

/** With a reference, the subject is unique, so mail programs do not fold enquiries into one conversation. */
export const withReference = (subject: string, reference?: string) => (reference ? `${subject} [${reference}]` : subject);

/** One padded block of the card. `inner` is HTML that is already safe. */
export function block(inner: string, padding = "22px 28px 0") {
  return `
      <tr><td class="pad" style="padding:${padding}">${inner}
      </td></tr>`;
}

export function heading(title: string) {
  return `
        <div style="font-family:${FONT};font-size:12px;line-height:16px;font-weight:700;letter-spacing:0.6px;color:${NAVY};padding:0 0 6px">${escapeHtml(title)}</div>`;
}

export function paragraph(html: string, style = "") {
  return `
        <div style="font-family:${FONT};font-size:15px;line-height:23px;color:${INK};${style}">${html}</div>`;
}

/** Rows of label and value. The label column is narrow enough to stay beside the value on a small phone. */
export function fieldTable(fields: Field[]) {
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
            <td width="112" style="width:112px;padding:9px 12px 9px 0;${line}font-family:${FONT};font-size:13px;line-height:20px;color:${SLATE};vertical-align:top">${escapeHtml(label)}</td>
            <td style="padding:9px 0;${line}font-family:${FONT};font-size:15px;line-height:20px;color:${INK};vertical-align:top;word-break:break-word">${content}</td>
          </tr>`;
  };
  return `
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-top:2px solid ${NAVY}">${fields.map(row).join("")}
        </table>`;
}

export function section({ title, fields }: Section) {
  return block(heading(title) + fieldTable(fields));
}

/** A quiet strip of facts, for example the reference and the time received. They sit side by side when there is room. */
export function factStrip(facts: { label: string; value: string }[]) {
  const cell = ({ label, value }: { label: string; value: string }) => `
          <div style="display:inline-block;vertical-align:top;padding:0 28px 10px 0">
            <div style="font-family:${FONT};font-size:12px;line-height:16px;color:${SLATE}">${escapeHtml(label)}</div>
            <div style="font-family:${FONT};font-size:15px;line-height:22px;font-weight:600;color:${INK}">${escapeHtml(value)}</div>
          </div>`;
  return `
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:${PAGE};border-radius:10px"><tr>
          <td style="padding:12px 16px 2px;font-size:0;line-height:0">${facts.map(cell).join("")}
          </td>
        </tr></table>`;
}

/** The visitor's own words, set apart by a coloured rule. `html` is already safe. */
export function quoted(html: string) {
  return `
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr>
          <td width="3" style="width:3px;background:${LIME};border-radius:3px;font-size:0;line-height:0">&nbsp;</td>
          <td style="padding:1px 0 1px 14px;font-family:${FONT};font-size:15px;line-height:23px;color:${INK};word-break:break-word">${html}</td>
        </tr></table>`;
}

/** The one button of the email. Full width on a phone. */
export function button(href: string, label: string) {
  return `
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-top:16px"><tr>
          <td style="background:${NAVY};border-radius:8px">
            <a class="btn" href="${escapeHtml(href)}" style="display:inline-block;padding:12px 22px;font-family:${FONT};font-size:15px;line-height:20px;font-weight:600;color:#ffffff;text-decoration:none">${escapeHtml(label)}</a>
          </td>
        </tr></table>`;
}

type Shell = {
  title: string;
  /** Short words beside the logo that say what this email is. */
  label: string;
  /** Shown by inbox lists after the subject. */
  preview: string;
  /** Blocks made with block() and section(). */
  body: string;
  /** Small print at the bottom, as safe HTML. */
  footer: string;
};

export function shell({ title, label, preview, body, footer }: Shell) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="light" />
<meta name="supported-color-schemes" content="light" />
<title>${escapeHtml(title)}</title>
<style>
  @media (max-width: 520px) {
    .wrap { padding: 0 !important; }
    .card { border-radius: 0 !important; border-left: 0 !important; border-right: 0 !important; }
    .pad { padding-left: 20px !important; padding-right: 20px !important; }
    .name { font-size: 22px !important; line-height: 28px !important; }
    .btn { display: block !important; text-align: center !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:${PAGE};font-family:${FONT};color:${INK};-webkit-text-size-adjust:100%">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escapeHtml(preview)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:${PAGE}">
    <tr><td class="wrap" align="center" style="padding:20px 12px">
    <table class="card" role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background:#ffffff;border:1px solid ${RULE};border-radius:14px">
      <tr><td class="pad" style="padding:18px 28px 14px;border-bottom:1px solid ${RULE}">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr>
          <td style="vertical-align:middle"><img src="cid:${LOGO_CID}" width="${LOGO_WIDTH}" height="${LOGO_HEIGHT}" alt="Noralix Labs" style="display:block;border:0;outline:none;width:${LOGO_WIDTH}px;height:${LOGO_HEIGHT}px;font-family:${FONT};font-size:16px;font-weight:700;color:${NAVY}" /></td>
          <td align="right" style="vertical-align:middle;font-family:${FONT};font-size:13px;line-height:18px;color:${SLATE}">${escapeHtml(label)}</td>
        </tr></table>
      </td></tr>${body}
      <tr><td class="pad" style="padding:22px 28px 22px">
        <div style="padding-top:14px;border-top:1px solid ${RULE};font-family:${FONT};font-size:12px;line-height:18px;color:${FAINT}">
          ${footer}
        </div>
      </td></tr>
    </table>
    </td></tr>
  </table>
</body>
</html>`;
}

/** Label and value pairs for the plain-text copy. */
export const textFields = (fields: Field[]) => fields.map(({ label, value }) => `${label}\n${display(value)}`).join("\n\n");
