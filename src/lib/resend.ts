import { Resend } from "resend";

import { site } from "@/content/site";
import { contactConfirmationSubject, renderContactConfirmation, renderRfqConfirmation, rfqConfirmationSubject, type Sender } from "@/emails/inquiry-confirmation";
import { contactSubject, renderContactNotification, renderRfqNotification, rfqSubject } from "@/emails/inquiry-notification";
import { LOGO_CID, LOGO_FILENAME, LOGO_PNG_BASE64 } from "@/emails/logo";
import type { ContactSubmission, RfqSubmission } from "@/lib/inquiries";
import { newReference } from "@/lib/reference";
import { SITE_URL } from "@/lib/seo";

/*
 * Each enquiry sends two emails:
 *   1. to the team (RESEND_TO_EMAIL), with every answer; a reply goes to the visitor;
 *   2. to the visitor, saying it was received; a reply goes to the public address of the site.
 * The first must succeed, or the visitor is told to try again. The second is a courtesy: if it fails,
 * the enquiry still counts as sent and the failure is logged without any personal data.
 */

function requiredEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing env var: ${name}`);
  return value;
}

let resendClient: Resend | null = null;

export function getResendClient() {
  if (!resendClient) {
    resendClient = new Resend(requiredEnv("RESEND_API_KEY"));
  }
  return resendClient;
}

export function getResendDefaults() {
  return {
    from: requiredEnv("RESEND_FROM_EMAIL"),
    to: requiredEnv("RESEND_TO_EMAIL"),
  };
}

type Outgoing = { to: string; subject: string; html: string; text: string; replyTo?: string; headers: Record<string, string> };

async function send(kind: string, mail: Outgoing) {
  const response = await getResendClient().emails.send({
    from: getResendDefaults().from,
    to: mail.to,
    subject: mail.subject,
    replyTo: mail.replyTo ? [mail.replyTo] : undefined,
    html: mail.html,
    text: mail.text,
    headers: mail.headers,
    // The logo travels with the email and is shown from there (<img src="cid:...">), so it appears at once.
    attachments: [{ filename: LOGO_FILENAME, content: LOGO_PNG_BASE64, contentType: "image/png", contentId: LOGO_CID }],
  });
  if (response.error) throw new Error(`Resend rejected ${kind}: ${response.error.name}`);
}

const sender = (): Sender => ({ legalName: site.legalName, siteUrl: SITE_URL, phone: site.phone });

async function sendBoth(form: "rfq" | "contact", reference: string, team: Omit<Outgoing, "to" | "headers">, visitor: Omit<Outgoing, "replyTo" | "headers">) {
  const { to } = getResendDefaults();
  // A unique id per email keeps Gmail from folding enquiries with similar subjects into one conversation.
  await send("notification", { ...team, to, headers: { "X-Entity-Ref-ID": reference } });
  try {
    await send("confirmation", {
      ...visitor,
      replyTo: site.email ?? to,
      // Tells mail servers this is an automatic message, so out-of-office replies do not answer it.
      headers: { "X-Entity-Ref-ID": `${reference}-C`, "Auto-Submitted": "auto-generated" },
    });
  } catch (error) {
    console.error(`[${form}] confirmation to the visitor failed`, error instanceof Error ? error.message : "unknown error");
  }
}

export function sendContactEmails(payload: ContactSubmission, createdAt: Date) {
  const reference = newReference(createdAt);
  const details = { ...payload, createdAt, reference };
  return sendBoth(
    "contact",
    reference,
    { subject: contactSubject(payload, reference), ...renderContactNotification(details), replyTo: payload.email || undefined },
    { to: payload.email, subject: contactConfirmationSubject(reference), ...renderContactConfirmation(details, sender()) },
  );
}

export function sendRfqEmails(payload: RfqSubmission, createdAt: Date) {
  const reference = newReference(createdAt);
  const details = { ...payload, createdAt, reference };
  return sendBoth(
    "rfq",
    reference,
    { subject: rfqSubject(payload, reference), ...renderRfqNotification(details), replyTo: payload.email || undefined },
    { to: payload.email, subject: rfqConfirmationSubject(reference), ...renderRfqConfirmation(details, sender()) },
  );
}
