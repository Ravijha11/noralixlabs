import assert from "node:assert/strict";
import test from "node:test";

import { contactConfirmationSubject, renderContactConfirmation, renderRfqConfirmation, rfqConfirmationSubject } from "../src/emails/inquiry-confirmation.ts";
import { contactSubject, renderRfqNotification, rfqSubject } from "../src/emails/inquiry-notification.ts";
import { LOGO_CID, LOGO_PNG_BASE64 } from "../src/emails/logo.ts";
import { newReference } from "../src/lib/reference.ts";

const createdAt = new Date("2026-12-17T06:30:00.000Z");
const sender = { legalName: "Noralix Labs Pvt Ltd", siteUrl: "https://www.noralixlabs.com", phone: "+91 96306 93905" };
const quote = {
  dosageForm: "dry_powders",
  projectStage: "tech_transfer",
  markets: ["india"],
  otherMarkets: "Oman <b>and</b> www.example.com",
  services: ["stability", "dossier"],
  requirements: "<script>alert(1)</script>\nVisit www.example.com now.",
  timeline: "12 weeks, see www.example.com",
  name: "Aarav Mehta",
  email: "aarav@example.com",
  company: "<img src=x onerror=alert(1)> www.example.com",
  country: "SA",
  phone: "+966512345678",
} as const;

test("reference: date in India time and four unambiguous characters, different each time", () => {
  const first = newReference(new Date("2026-12-17T20:00:00.000Z")); // already 18 December in India
  assert.match(first, /^NLX-261218-[A-HJ-NP-Z2-9]{4}$/);
  const many = new Set(Array.from({ length: 200 }, () => newReference(createdAt)));
  assert.ok(many.size > 190);
});

test("subjects end with the reference, so each email has its own subject", () => {
  assert.equal(rfqSubject({ name: "Aarav Mehta", company: "Example Pharma", dosageForm: "tablets" }, "NLX-261217-K7QF"), "Quote request: Example Pharma, Tablets (Aarav Mehta) [NLX-261217-K7QF]");
  assert.equal(contactSubject({ name: "Anjali Rao", company: "" }, "NLX-261217-K7QF"), "Contact message: Anjali Rao [NLX-261217-K7QF]");
  assert.equal(rfqConfirmationSubject("NLX-261217-K7QF"), "We have received your quote request [NLX-261217-K7QF]");
  assert.equal(contactConfirmationSubject(), "We have received your message");
});

test("team email: shows the reference and every answer, and the logo comes from inside the email", () => {
  const mail = renderRfqNotification({ ...quote, markets: [...quote.markets], services: [...quote.services], createdAt, reference: "NLX-261217-K7QF" });
  assert.match(mail.html, /NLX-261217-K7QF/);
  assert.match(mail.text, /Reference\nNLX-261217-K7QF/);
  for (const part of ["Dry powders or sachets", "Technology transfer", "Stability studies, CTD dossier", "12 weeks", "Aarav Mehta", "Saudi Arabia", "aarav@example.com", "+966512345678"]) {
    assert.ok(mail.html.includes(part), part);
  }
  assert.ok(mail.html.includes(`src="cid:${LOGO_CID}"`));
  assert.doesNotMatch(mail.html, /src="https?:/);
  assert.ok(Buffer.from(LOGO_PNG_BASE64, "base64").subarray(1, 4).toString() === "PNG");
});

test("visitor confirmation: fixed choices only, nothing typed freely, no response time", () => {
  const mail = renderRfqConfirmation({ ...quote, markets: [...quote.markets], services: [...quote.services], createdAt, reference: "NLX-261217-K7QF" }, sender);
  const all = `${mail.html}\n${mail.text}`;
  for (const part of ["Thank you, Aarav Mehta.", "NLX-261217-K7QF", "Dry powders or sachets", "Technology transfer", "India, and the other markets you named", "Stability studies, CTD dossier", "We reply by email", "+91 96306 93905"]) {
    assert.ok(all.includes(part), part);
  }
  for (const part of ["alert(1)", "www.example.com", "Oman", "12 weeks", "onerror", "+966512345678", "aarav@example.com"]) {
    assert.ok(!all.includes(part), part);
  }
  assert.doesNotMatch(mail.text, /within \d+|\d+ (hours|business days|working days)|shortly|same day|24\/7/i);
  assert.match(mail.html, /href="tel:\+919630693905"/);
  assert.match(mail.html, /href="https:\/\/www\.noralixlabs\.com\/how-we-work"/);
});

test("visitor confirmation: a name that reads as a web address is not repeated, and a missing phone is left out", () => {
  const mail = renderContactConfirmation(
    { name: "Visit www.example.com", email: "x@example.com", company: "", phone: "", projectStage: "Stability studies", interest: "", message: "Hello there, a message.", createdAt },
    { ...sender, phone: null },
  );
  const all = `${mail.html}\n${mail.text}`;
  assert.ok(all.includes("Thank you.") && !all.includes("www.example.com") && !all.includes("Hello there"));
  assert.ok(!all.includes("or call") && !all.includes("tel:"));
  assert.match(mail.text, /Service interest\nNot provided/);
  assert.match(mail.html, /href="https:\/\/www\.noralixlabs\.com\/rfq"/);
});
