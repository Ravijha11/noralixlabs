import assert from "node:assert/strict";
import test from "node:test";

import {
  validateContactSubmission,
  validateRfqSubmission,
} from "../src/lib/inquiries.ts";
import { contactSubject, renderContactNotification, renderRfqNotification, rfqSubject } from "../src/emails/inquiry-notification.ts";
import { parseFormBody, readLimitedBody } from "../src/lib/request-body.ts";

const contact = {
  name: "Dr. Anjali Rao",
  company: "Noralix Pharmaceuticals Pvt Ltd",
  phone: "9876543210",
  email: "anjali@example.com",
  projectStage: "Early development",
  interest: "Formulation development",
  message: "We need formulation development support for an oral solid product.",
};

test("contact form: a stage sent with the old capital letters is accepted and stored in the list's spelling", () => {
  const old = validateContactSubmission({ ...contact, projectStage: "Early Development", interest: "Not Sure Yet" });
  assert.equal(old.ok, true);
  if (old.ok) {
    assert.equal(old.data.projectStage, "Early development");
    assert.equal(old.data.interest, "Not sure yet");
  }
  const unknown = validateContactSubmission({ ...contact, projectStage: "Anything else" });
  assert.equal(unknown.ok, false);
});

test("contact form: email is required and phone is optional", () => {
  const withoutPhone = validateContactSubmission({ ...contact, phone: "  " });
  assert.equal(withoutPhone.ok, true);
  if (withoutPhone.ok) assert.equal(withoutPhone.data.phone, "");

  const withoutEmail = validateContactSubmission({ ...contact, email: "  " });
  assert.deepEqual(withoutEmail, { ok: false, errors: { email: "Email is required." } });

  const normalized = validateContactSubmission({ ...contact, phone: "91 9876543210", email: " Anjali@Example.com " });
  assert.equal(normalized.ok, true);
  if (normalized.ok) {
    assert.equal(normalized.data.phone, "+919876543210");
    assert.equal(normalized.data.email, "anjali@example.com");
  }
});

test("normalizes each supported Indian phone format", () => {
  for (const phone of ["9876543210", "+919876543210", "+91 9876543210", "91 9876543210"]) {
    const result = validateContactSubmission({ ...contact, phone });
    assert.equal(result.ok, true, phone);
    if (result.ok) assert.equal(result.data.phone, "+919876543210");
  }
});

test("rejects SQL-shaped names rather than forwarding them", () => {
  const result = validateContactSubmission({
    ...contact,
    name: "%') OR EXTRACTVALUE(3264,CONCAT(0x7e,(SELECT(ELT(3264=3264,1)))),0x7e))-- -",
  });

  assert.deepEqual(result, { ok: false, errors: { name: "Enter a valid name." } });
});

test("rejects header injection in email and names", () => {
  const emailResult = validateContactSubmission({
    ...contact,
    email: "test@example.com\r\nBcc: attacker@example.com",
  });
  const nameResult = validateContactSubmission({ ...contact, name: "John\nBcc: attacker@example.com" });

  assert.deepEqual(emailResult, { ok: false, errors: { email: "Enter a valid email address." } });
  assert.deepEqual(nameResult, { ok: false, errors: { name: "Enter a valid name." } });
});

test("rejects invalid phone numbers and untrusted dropdown values", () => {
  const phoneResult = validateContactSubmission({ ...contact, phone: "0000000000" });
  const stageResult = validateContactSubmission({ ...contact, projectStage: "DROP TABLE leads" });

  assert.deepEqual(phoneResult, { ok: false, errors: { phone: "Enter a valid phone number, or leave it empty." } });
  assert.deepEqual(stageResult, { ok: false, errors: { projectStage: "Select a valid project stage." } });
});

test("rejects short and non-numeric phone numbers", () => {
  for (const phone of ["123", "abcdefghij"]) {
    const result = validateContactSubmission({ ...contact, phone });
    assert.deepEqual(result, { ok: false, errors: { phone: "Enter a valid phone number, or leave it empty." } });
  }
});

const quote = {
  dosage_form: "tablets",
  project_stage: "development",
  markets: ["india", "uae"],
  other_markets: "",
  services: ["formulation", "stability"],
  requirements: "Please support tablet formulation development.",
  timeline: "Filing planned for Q3 2027",
  name: "Aarav Mehta",
  email: "aarav@example.com",
  company: "Example Pharma",
  country: "AE",
  phone_country: "AE",
  phone: "050 123 4567",
};

test("quote form: accepts a complete request and puts the phone number in international form", () => {
  const result = validateRfqSubmission(quote);

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.deepEqual(result.data.markets, ["india", "uae"]);
    assert.deepEqual(result.data.services, ["formulation", "stability"]);
    assert.equal(result.data.country, "AE");
    assert.equal(result.data.phone, "+971501234567");
  }
});

test("quote form: keeps message HTML as data", () => {
  const result = validateRfqSubmission({ ...quote, requirements: "<img src=x onerror=alert(1)> Please support tablet formulation development." });

  assert.equal(result.ok, true);
  if (result.ok) assert.match(result.data.requirements, /<img src=x/);
});

test("quote form: work email, company, country, a service and a market are required; phone is not", () => {
  const result = validateRfqSubmission({ ...quote, email: "", company: " ", country: "", services: [], markets: [], phone: "", phone_country: "" });

  assert.deepEqual(result, {
    ok: false,
    errors: {
      markets: "Choose at least one target market.",
      country: "Country is required.",
      services: "Choose at least one service.",
      email: "Email is required.",
      company: "Company is required.",
    },
  });

  const noPhone = validateRfqSubmission({ ...quote, phone: "", phone_country: "" });
  assert.equal(noPhone.ok, true);
  if (noPhone.ok) assert.equal(noPhone.data.phone, "");
});

test("quote form: one checked box arrives as a string, and a typed market counts as a market", () => {
  const single = validateRfqSubmission({ ...quote, markets: "saudi_arabia", services: "not_sure" });
  assert.equal(single.ok, true);
  if (single.ok) {
    assert.deepEqual(single.data.markets, ["saudi_arabia"]);
    assert.deepEqual(single.data.services, ["not_sure"]);
  }

  const several = validateRfqSubmission({ ...quote, markets: ["brazil", "russia", "mexico", "malaysia", "vietnam", "chile"] });
  assert.equal(several.ok, true);

  const typed = validateRfqSubmission({ ...quote, markets: [], other_markets: "Oman" });
  assert.equal(typed.ok, true);
  if (typed.ok) assert.equal(typed.data.otherMarkets, "Oman");
});

test("quote form: refuses answers that are not on the lists", () => {
  const result = validateRfqSubmission({ ...quote, dosage_form: "DROP TABLE", services: ["stability", "free money"], markets: ["mars"], country: "ZZ" });

  assert.deepEqual(result, {
    ok: false,
    errors: {
      markets: "Select a valid target market.",
      country: "Select a valid country.",
      dosage_form: "Select a valid dosage form.",
      services: "Select a valid service.",
    },
  });
});

test("quote form: phone numbers for India, the UAE and Saudi Arabia", () => {
  const phone = (fields: Record<string, string>) => {
    const result = validateRfqSubmission({ ...quote, ...fields });
    return result.ok ? result.data.phone : result.errors.phone;
  };

  assert.equal(phone({ phone_country: "IN", phone: "98765 43210" }), "+919876543210");
  assert.equal(phone({ phone_country: "IN", phone: "09876543210" }), "+919876543210");
  assert.equal(phone({ phone_country: "SA", phone: "0512345678" }), "+966512345678");
  // A number typed with its own code is taken as written, whatever the list says.
  assert.equal(phone({ phone_country: "IN", phone: "+971 50 123 4567" }), "+971501234567");

  assert.equal(phone({ phone_country: "IN", phone: "12345" }), "Enter a valid phone number, or leave it empty.");
  assert.equal(phone({ phone_country: "AE", phone: "0000000000" }), "Enter a valid phone number, or leave it empty.");
  assert.equal(phone({ phone_country: "AE", phone: "call me" }), "Enter a valid phone number, or leave it empty.");
  assert.equal(phone({ phone_country: "", phone: "501234567" }), "Choose the country code for the phone number.");
});

test("escapes user-controlled HTML in the notification while preserving message line breaks", () => {
  const notification = renderRfqNotification({
    dosageForm: "dry_powders",
    projectStage: "tech_transfer",
    markets: ["india"],
    otherMarkets: "Oman",
    services: ["stability", "dossier"],
    requirements: "<script>alert(1)</script>\nNeed formulation support.",
    timeline: "12 weeks",
    name: "Aarav Mehta",
    email: "aarav@example.com",
    company: "<img src=x onerror=alert(1)>",
    country: "SA",
    phone: "",
    createdAt: new Date("2026-09-10T13:00:00.000Z"),
  });

  assert.doesNotMatch(notification.html, /<script>alert\(1\)<\/script>|<img src=x/);
  assert.match(notification.html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;<br \/>/);
  assert.match(notification.text, /<script>alert\(1\)<\/script>/);
  // The team reads words, not form values.
  assert.match(notification.text, /Dosage form\nDry powders or sachets/);
  assert.match(notification.text, /Project stage\nTechnology transfer/);
  assert.match(notification.text, /Target markets\nIndia, Oman/);
  assert.match(notification.text, /Services\nStability studies, CTD dossier/);
  assert.match(notification.text, /Country\nSaudi Arabia/);
  assert.match(notification.text, /Phone\nNot provided/);
});

test("notification email: the subject names the sender, and the reply button and links go to the visitor", () => {
  const createdAt = new Date("2026-12-17T06:30:00.000Z");
  const contactMessage = renderContactNotification({
    name: "Anjali Rao",
    email: "anjali@example.com",
    company: "",
    phone: "+919876543210",
    projectStage: "Stability studies",
    interest: "Stability studies",
    message: "We need a stability protocol for a tablet.\nSecond line.",
    createdAt,
  });

  assert.equal(contactSubject({ name: "Anjali Rao", company: "" }), "Contact message: Anjali Rao");
  assert.equal(contactSubject({ name: "Anjali Rao", company: "Example Pharma" }), "Contact message: Anjali Rao, Example Pharma");
  assert.equal(rfqSubject({ name: "Aarav Mehta", company: "Example\r\nBcc: x@example.com", dosageForm: "tablets" }), "Quote request: Example Bcc: x@example.com, Tablets (Aarav Mehta)");
  assert.ok(rfqSubject({ name: "Aarav Mehta", company: "x".repeat(400), dosageForm: "tablets" }).length <= 140);

  assert.match(contactMessage.html, /Reply to Anjali Rao<\/a>/);
  assert.match(contactMessage.html, /href="mailto:anjali@example\.com\?subject=Your%20enquiry%20to%20Noralix%20Labs"/);
  assert.match(contactMessage.html, /href="tel:\+919876543210"/);
  assert.match(contactMessage.html, /Received 17 December 2026, 12:00 IST, from the contact form/);
  assert.match(contactMessage.text, /^NORALIX LABS WEBSITE\nNEW CONTACT MESSAGE\nFrom Anjali Rao\n/);
  assert.match(contactMessage.text, /Company\nNot provided/);
  assert.match(contactMessage.text, /Replying to this email writes to anjali@example\.com\./);
});

test("enforces the request-body byte limit while reading a stream", async () => {
  const accepted = await readLimitedBody(new Request("https://example.test", { method: "POST", body: "12345" }), 5);
  const rejected = await readLimitedBody(new Request("https://example.test", { method: "POST", body: "123456" }), 5);

  if (!accepted) throw new Error("Expected the limited body to be accepted.");
  assert.equal(new TextDecoder().decode(accepted), "12345");
  assert.equal(rejected, null);
});

test("parses a browser multipart body whose boundary has mixed case", async () => {
  // Chrome, Edge and Safari send boundaries like this one. Lower-casing the
  // content-type header (an earlier bug) made every quote request fail.
  const boundary = "----WebKitFormBoundaryAbC123xYz";
  const body = [
    `--${boundary}`,
    'Content-Disposition: form-data; name="name"',
    "",
    "Aarav Mehta",
    `--${boundary}`,
    'Content-Disposition: form-data; name="dosage_form"',
    "",
    "tablets",
    `--${boundary}--`,
    "",
  ].join("\r\n");
  const contentType = `multipart/form-data; boundary=${boundary}`;

  const parsed = await parseFormBody(new TextEncoder().encode(body), contentType);
  assert.deepEqual(parsed, { name: "Aarav Mehta", dosage_form: "tablets" });

  const encoded = await parseFormBody(
    new TextEncoder().encode("name=Aarav+Mehta"),
    "application/x-www-form-urlencoded",
  );
  assert.deepEqual(encoded, { name: "Aarav Mehta" });

  const broken = await parseFormBody(new TextEncoder().encode(body), contentType.toLowerCase());
  assert.equal(broken, null);
});

test("a form field sent several times becomes a list", async () => {
  const parsed = await parseFormBody(
    new TextEncoder().encode("services=stability&services=dossier&markets=india&name=Aarav+Mehta"),
    "application/x-www-form-urlencoded",
  );
  assert.deepEqual(parsed, { services: ["stability", "dossier"], markets: "india", name: "Aarav Mehta" });
});
