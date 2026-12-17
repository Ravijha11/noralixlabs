// Pictures of the four emails the site sends (two to the team, two to the visitor), made from example answers. Nothing is sent.
//   node --experimental-strip-types scripts/redesign/email-preview.mjs [out dir]
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import { contactConfirmationSubject, renderContactConfirmation, renderRfqConfirmation, rfqConfirmationSubject } from "../../src/emails/inquiry-confirmation.ts";
import { contactSubject, renderContactNotification, renderRfqNotification, rfqSubject } from "../../src/emails/inquiry-notification.ts";
import { LOGO_CID, LOGO_PNG_BASE64 } from "../../src/emails/logo.ts";

const out = resolve(process.argv[2] ?? "docs/redesign/gate-4");
mkdirSync(out, { recursive: true });
const createdAt = new Date("2026-12-17T06:30:00.000Z");
const quote = {
  dosageForm: "tablets", projectStage: "stability", markets: ["india", "uae"], otherMarkets: "Oman", services: ["stability", "dossier"],
  requirements: "Generic tablet, 500 mg. Three registration batches are planned.\nWe need a stability protocol and report for India and the UAE.",
  timeline: "Filing planned for the third quarter of 2027", name: "Asha Verma", email: "asha.verma@example.com", company: "Example Pharma", country: "AE", phone: "+971501234567",
};
const contact = {
  name: "Anjali Rao", email: "anjali@example.com", company: "Example Pharma", phone: "", projectStage: "Stability studies", interest: "Stability studies",
  message: "We have a capsule product in development and want to understand how a stability study with you would run.\nCan we arrange a call?",
};
const reference = "NLX-261217-K7QF";
const sender = { legalName: "Noralix Labs Pvt Ltd", siteUrl: "https://www.noralixlabs.com", phone: "+91 96306 93905" };
const mails = [
  ["email-quote", rfqSubject(quote, reference), renderRfqNotification({ ...quote, createdAt, reference })],
  ["email-contact", contactSubject(contact, reference), renderContactNotification({ ...contact, createdAt, reference })],
  ["email-quote-visitor", rfqConfirmationSubject(reference), renderRfqConfirmation({ ...quote, createdAt, reference }, sender)],
  ["email-contact-visitor", contactConfirmationSubject(reference), renderContactConfirmation({ ...contact, createdAt, reference }, sender)],
];
// In a real email the logo is an attachment the HTML points to. A browser cannot follow that, so the picture gets the same bytes directly.
const withLogo = (html) => html.replaceAll(`cid:${LOGO_CID}`, `data:image/png;base64,${LOGO_PNG_BASE64}`);
const browser = await chromium.launch({ channel: "chrome" });
for (const [name, subject, mail] of mails) {
  const file = resolve(out, `${name}.html`);
  writeFileSync(file, withLogo(mail.html));
  writeFileSync(resolve(out, `${name}.txt`), `Subject: ${subject}\n\n${mail.text}\n`);
  for (const width of [700, 390, 340]) {
    const page = await browser.newPage({ viewport: { width, height: 600 }, deviceScaleFactor: width < 500 ? 2 : 1 });
    await page.goto(pathToFileURL(file).href);
    await page.screenshot({ path: resolve(out, `${name}-${width}.jpg`), type: "jpeg", quality: 85, fullPage: true });
    await page.close();
  }
  console.log(`${name}: ${subject}`);
}
await browser.close();
