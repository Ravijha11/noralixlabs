// Checks for the three-step quote form and the contact form (Phase 4), and the analytics events (Phase 5).
//
//   node scripts/redesign/check-forms.mjs [base url] [--mail=http://127.0.0.1:3399]
//
// Without --mail, only requests that the server refuses are made: nothing is sent by email.
// With --mail, complete requests are sent too. That is allowed only against the test server
// (scripts/redesign/test-server.mjs), which keeps the messages on this computer. The script
// asks the mail sink which site it serves and stops if it is not the site under test.
import { chromium } from "playwright-core";

const args = process.argv.slice(2);
const base = args.find((a) => !a.startsWith("--")) ?? "http://localhost:3300";
const mail = args.find((a) => a.startsWith("--mail="))?.slice(7) ?? null;
const DRAFT_KEY = "noralix:quote-draft:v1";

const results = [];
const check = (name, pass, detail = "") => results.push({ name, pass: Boolean(pass), detail: typeof detail === "string" ? detail : JSON.stringify(detail) });
const consoleErrors = [];

// Each run uses its own made-up client address, so the limit of 5 requests in 15 minutes starts fresh.
const run = Math.floor(Math.random() * 250) + 1;
const client = (n) => `203.0.113.${(run + n) % 250}`;

// Each enquiry sends two emails: one to the team's address and one to the visitor.
const allMail = async () => (mail ? (await (await fetch(`${mail}/__mail`)).json()).messages : []);
const toTeam = (message) => [].concat(message.to).join() === "inbox@example.com";
const inbox = async () => (await allMail()).filter(toTeam);
const visitorMail = async () => (await allMail()).filter((message) => !toTeam(message));
if (mail) {
  const info = await (await fetch(`${mail}/__mail`)).json().catch(() => null);
  if (!info || info.site !== base) {
    console.error(`Stopped: the mail sink at ${mail} does not serve ${base}. Complete requests are sent only to the test server.`);
    process.exit(2);
  }
  await fetch(`${mail}/__mail`, { method: "DELETE" });
}

const browser = await chromium.launch({ channel: "chrome" });
const open = async (path, { width = 1440, height = 900, js = true, ip = client(0) } = {}) => {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce", javaScriptEnabled: js, extraHTTPHeaders: { "x-forwarded-for": ip } });
  const page = await context.newPage();
  page.on("console", (m) => m.type() === "error" && consoleErrors.push(`${path} ${m.text().slice(0, 160)}`));
  page.on("pageerror", (e) => consoleErrors.push(`${path} pageerror ${e.message.slice(0, 160)}`));
  const posts = [];
  page.on("request", (r) => r.method() === "POST" && posts.push(new URL(r.url()).pathname));
  await page.goto(base + path, { waitUntil: "load" });
  await page.waitForTimeout(400);
  return { page, posts, close: () => context.close() };
};

const state = (page) =>
  page.evaluate(() => {
    const form = document.getElementById("rfq-form");
    const data = new FormData(form);
    const steps = [...form.querySelectorAll(".d-quote-step")];
    const summary = form.querySelector(".d-error-summary");
    return {
      visible: steps.map((s) => getComputedStyle(s).display !== "none"),
      current: form.querySelector('.d-quote-progress [aria-current="step"]')?.textContent?.replace(/\s+/g, " ").trim() ?? "",
      problems: summary ? [...summary.querySelectorAll("a")].map((a) => a.getAttribute("href")) : [],
      summaryText: summary?.innerText ?? "",
      focusInSummary: document.activeElement?.closest(".d-error-summary") !== null && document.activeElement?.closest(".d-error-summary") !== undefined,
      focusId: document.activeElement?.id ?? "",
      dosage: data.get("dosage_form"),
      stage: data.get("project_stage"),
      markets: data.getAll("markets"),
      services: data.getAll("services"),
      name: data.get("name"),
      requirements: data.get("requirements"),
      phoneCountry: data.get("phone_country"),
      sideways: document.scrollingElement.scrollWidth > window.innerWidth,
      draft: localStorage.getItem("noralix:quote-draft:v1"),
    };
  });
// The analytics events a page has recorded so far, in order.
const events = (page) => page.evaluate(() => (window.dataLayer ?? []).map((entry) => Array.from(entry)).filter((entry) => entry[0] === "event").map((entry) => ({ name: entry[1], ...entry[2] })));
const PERSONAL = ["Automated", "example.com", "Example Pharma", "Oman", "966", "0512", "Second line"];
const choose = (page, name, value) => page.locator(`#rfq-form input[name="${name}"][value="${value}"]`).check({ force: true });
/** The country pickers search as you type: open, type part of the name, Enter. */
async function pickCountry(page, id, text) {
  await page.locator(`#${id}`).click();
  await page.locator(`#${id}`).fill(text);
  await page.keyboard.press("Enter");
}
const step = (n) => `[aria-labelledby="rfq-step-${n}"]`;
const move = (page, label) => page.locator(`#rfq-form .d-quote-step:not([data-off]) button:has-text("${label}")`).click();

// 1. Answers given on the site arrive in the form.
{
  const { page, close } = await open("/");
  await page.locator('.d-start-form input[name="dosage_form"][value="capsules"]').check({ force: true });
  await page.locator('.d-start-form select[name="project_stage"]').selectOption("analytical");
  await page.locator('.d-start-form input[name="markets"][value="uae"]').check({ force: true });
  await page.locator('.d-start-form input[name="markets"][value="saudi_arabia"]').check({ force: true });
  await pickCountry(page, "start-other_markets", "kenya");
  await Promise.all([page.waitForURL(/\/rfq\?/), page.locator(".d-start-form button[type=submit]").click()]);
  await page.waitForTimeout(600);
  const s = await state(page);
  const markets = await page.locator('#rfq-form input[name="markets"]:checked').evaluateAll((list) => list.map((input) => input.value).join());
  check("Homepage start form (step 1 of the form) fills in the dosage form, the stage and the target markets", s.dosage === "capsules" && s.stage === "analytical" && markets === "uae,saudi_arabia", { ...s, markets });
  const others = () => page.locator("#rfq-other_markets-text").inputValue();
  check("Homepage start form: a country chosen by search arrives too", (await others()) === "Kenya", await others());
  const marketList = await page.locator('#rfq-form input[name="markets"]').evaluateAll((list) => list.map((input) => input.value).join());
  check("The target markets offer the nine listed countries", marketList === "india,uae,saudi_arabia,brazil,russia,mexico,malaysia,vietnam,chile", marketList);
  await pickCountry(page, "rfq-other_markets", "europe");
  await pickCountry(page, "rfq-other_markets", "brazil");
  const brazil = await page.locator('#rfq-form input[value="brazil"]').isChecked();
  check("Other countries: several can be chosen, and one that has a checkbox ticks it instead", (await others()) === "Kenya, European Union" && brazil, { others: await others(), brazil });
  await page.getByRole("button", { name: "Remove Kenya" }).click();
  await page.locator('#rfq-form input[value="brazil"]').uncheck({ force: true });
  await page.waitForTimeout(500);
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(600);
  check("Other countries: a removed one stays removed after a reload, and the link adds its own again", (await others()) === "European Union, Kenya", await others());

  // A link with a value that is not on the list changes nothing, also not an answer saved before.
  await page.goto(base + "/rfq?dosage_form=bogus_value&project_stage=nonsense&markets=mars&other_markets=Mars", { waitUntil: "load" });
  await page.waitForTimeout(600);
  const kept = await state(page);
  const keptMarkets = await page.locator('#rfq-form input[name="markets"]:checked').evaluateAll((list) => list.map((input) => input.value).join());
  check("A link with unknown values leaves the saved answers as they were", kept.dosage === "capsules" && kept.stage === "analytical" && keptMarkets === "uae,saudi_arabia" && (await others()) === "European Union, Kenya", { ...kept, keptMarkets, others: await others() });
  await page.evaluate(() => localStorage.clear());
  check("The form opens on step 1 and hides steps 2 and 3", s.visible.join() === "true,false,false" && s.current.includes("Product"), s);
  await close();
}
{
  const { page, close } = await open("/services/stability-studies");
  const href = await page.locator('.d-intro a.d-btn[href^="/rfq"]').first().getAttribute("href");
  await page.goto(base + href, { waitUntil: "load" });
  await page.waitForTimeout(400);
  const s = await state(page);
  check("A service page's quote link fills in the service", href === "/rfq?service=stability-studies" && s.services.join() === "stability", { href, services: s.services });
  await close();
}
{
  const { page, close } = await open("/dosage-forms/injectables");
  const href = await page.locator('.d-intro a.d-btn[href^="/rfq"]').first().getAttribute("href");
  await page.goto(base + href, { waitUntil: "load" });
  await page.waitForTimeout(400);
  check("A dosage-form page's quote link fills in the dosage form", (await state(page)).dosage === "injectables", href);
  await close();
}

// 2. The three steps, their checks, and what is kept. One request is refused by the server; no email is sent.
{
  const { page, posts, close } = await open("/rfq", { ip: client(1) });
  const text = await page.locator("main").evaluate((main) => main.textContent);
  check("No response time is promised on the quote page", !/within \d+|\d+ (hours|business days|working days)|shortly|same day|24\/7/i.test(text));

  await move(page, "Continue");
  let s = await state(page);
  check("Step 1 empty: three problems are listed, focus moves to the list, the step stays open", s.problems.join() === "#rfq-dosage_form,#rfq-project_stage,#rfq-markets" && s.focusInSummary && s.visible[0], s);
  check("Step 1 empty: each question shows its own message", (await page.locator(`${step(1)} .d-field-error`).count()) === 3);

  await page.locator('.d-error-summary a[href="#rfq-markets"]').click();
  check("A link in the list moves focus to its question", await page.evaluate(() => document.activeElement?.getAttribute("name") === "markets"));
  await choose(page, "dosage_form", "tablets");
  await choose(page, "project_stage", "stability");
  await choose(page, "markets", "uae");
  s = await state(page);
  check("A corrected question stops showing its message", s.problems.length === 0, s.problems);

  await move(page, "Continue");
  s = await state(page);
  check("Step 1 complete: step 2 opens and its heading takes focus", s.visible.join() === "false,true,false" && s.focusId === "rfq-step-2", s);
  check("The note about confidential details is shown on step 2", (await page.locator(step(2)).innerText()).includes("Please do not include confidential formulation details."));
  check("The confidentiality agreement is not promised in the form (claim not yet confirmed)", !/confidentiality agreement/i.test(await page.locator("#rfq-form").evaluate((f) => f.textContent)));

  // Enter in a text field must not send a half-filled form.
  await page.locator("#rfq-timeline").fill("Filing planned for the third quarter of 2027");
  await page.locator("#rfq-timeline").press("Enter");
  await page.waitForTimeout(300);
  s = await state(page);
  check("Enter on step 2 checks step 2 and sends nothing", s.problems.join() === "#rfq-services,#rfq-requirements" && !posts.includes("/api/rfq"), { problems: s.problems, posts });

  await choose(page, "services", "stability");
  await choose(page, "services", "dossier");
  await page.locator("#rfq-requirements").fill("Automated check of the quote form. This is not a real request.");
  await move(page, "Continue");
  s = await state(page);
  check("Step 2 complete: step 3 opens", s.visible.join() === "false,false,true" && s.focusId === "rfq-step-3", s);

  await move(page, "Back");
  s = await state(page);
  check("Back keeps what was typed", s.visible[1] && s.requirements.startsWith("Automated check") && s.services.join() === "stability,dossier", s);
  await move(page, "Continue");

  await page.locator('#rfq-form button[type="submit"]').click();
  await page.waitForTimeout(300);
  s = await state(page);
  check("Step 3 empty: name, work email and company are asked for; country starts on India; phone is not", s.problems.join() === "#rfq-name,#rfq-email,#rfq-company" && s.phoneCountry === "IN" && !posts.includes("/api/rfq"), s.problems);

  await page.locator("#rfq-name").fill("Automated Check");
  await page.locator("#rfq-email").fill("not-an-email");
  await page.locator("#rfq-company").fill("Example Pharma");
  await pickCountry(page, "rfq-country", "emirates");
  s = await state(page);
  check("The phone country code follows the country", s.phoneCountry === "AE", s.phoneCountry);
  check("The country and code lists start with India, Brazil, Mexico, Malaysia, Vietnam, Iran, Iraq, the Philippines and Chile", (await page.locator("#rfq-country-select option").evaluateAll((o) => o.slice(0, 9).map((x) => x.value).join())) === "IN,BR,MX,MY,VN,IR,IQ,PH,CL" && (await page.locator("#rfq-phone_country-select option").evaluateAll((o) => o.slice(0, 3).map((x) => x.textContent).join(" | "))) === "+91 India | +55 Brazil | +52 Mexico");
  // The list is part of the page: closing it must not move the button away in the middle of a click.
  await page.locator("#rfq-country").click();
  await page.locator('#rfq-form button[type="submit"]').click({ delay: 120 });
  await page.waitForTimeout(300);
  check("A button below an open country list works with one click", (await state(page)).problems.join() === "#rfq-email", (await state(page)).problems);
  await page.locator("#rfq-phone_country").click();
  await page.locator("#rfq-phone_country").fill("+63");
  const found = await page.locator("#rfq-phone_country ~ [role=listbox] [role=option]").allTextContents();
  await page.keyboard.press("Escape");
  check("The code list can be searched by dialling code, and Escape keeps the chosen code", found.join() === "+63Philippines" && (await page.locator("#rfq-phone_country").inputValue()) === "+971 United Arab Emirates", found);
  await page.locator('#rfq-form button[type="submit"]').click();
  await page.waitForTimeout(300);
  s = await state(page);
  check("A wrong email address is caught before sending", s.problems.join() === "#rfq-email" && (await page.locator("#rfq-email").getAttribute("aria-invalid")) === "true" && !posts.includes("/api/rfq"), s.problems);

  // The browser accepts this number; the server refuses it. No email is sent for a refused request.
  await page.locator("#rfq-email").fill("check@example.com");
  await page.locator("#rfq-phone").fill("000 000 000");
  await page.locator('#rfq-form button[type="submit"]').click();
  await page.waitForSelector(".d-error-summary", { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(300);
  s = await state(page);
  check("A request the server refuses: the problem is listed and linked, and focus moves to the list", posts.includes("/api/rfq") && s.problems.join() === "#rfq-phone" && s.focusInSummary, s);
  check("A request the server refuses: the field is marked and nothing typed is lost", (await page.locator("#rfq-phone").getAttribute("aria-invalid")) === "true" && s.name === "Automated Check" && s.requirements.startsWith("Automated check"), s);

  // Saved on the device: a reload brings the answers back.
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(500);
  s = await state(page);
  check("After a reload the answers are still there (saved on this device)", s.name === "Automated Check" && s.dosage === "tablets" && s.markets.join() === "uae" && s.services.join() === "stability,dossier" && s.phoneCountry === "AE", s);
  check("The honeypot field is not saved", s.draft !== null && !s.draft.includes("_gotcha"));

  await page.locator(".d-quote-clear").click();
  await page.waitForTimeout(300);
  s = await state(page);
  check("“Clear the form” empties the form and deletes the saved answers", s.name === "" && s.dosage === null && s.draft === null && s.visible[0], s);
  await close();
}

// 3. No sideways scroll on a phone, on each step.
{
  const { page, close } = await open("/rfq", { width: 360, height: 780, ip: client(2) });
  const wide = [];
  if ((await state(page)).sideways) wide.push(1);
  await choose(page, "dosage_form", "tablets");
  await choose(page, "project_stage", "stability");
  await choose(page, "markets", "india");
  await move(page, "Continue");
  if ((await state(page)).sideways) wide.push(2);
  await choose(page, "services", "not_sure");
  await page.locator("#rfq-requirements").fill("Automated check of the layout. Not a real request.");
  await move(page, "Continue");
  if ((await state(page)).sideways) wide.push(3);
  const small = await page.locator("#rfq-form .d-quote-step:not([data-off]) :is(input:not(.d-trap, [data-picker-native]), select:not([data-picker-native]), button)").evaluateAll((els) => els.filter((el) => el.getBoundingClientRect().height < 44).map((el) => el.id || el.textContent));
  check("360 px: no sideways scroll on any step", wide.length === 0, wide);
  check("360 px: fields and buttons on step 3 are at least 44 px high", small.length === 0, small);
  await page.locator(".d-quote-clear").click();
  await close();
}

// 4. The server on its own: spam trap, a page for browsers without JavaScript, and the request limit.
{
  const post = (fields, { json = true, ip = client(3) } = {}) =>
    fetch(`${base}/api/rfq`, {
      method: "POST",
      redirect: "manual",
      headers: { "content-type": "application/x-www-form-urlencoded", "x-forwarded-for": ip, ...(json ? { accept: "application/json" } : { accept: "text/html" }) },
      body: new URLSearchParams(fields).toString(),
    });
  const before = (await allMail()).length;
  const trap = await post({ _gotcha: "I am a robot", name: "Robot" });
  check("Spam trap: a filled hidden field is answered as sent, and nothing is sent", trap.status === 200 && (await trap.json()).ok === true && (await allMail()).length === before);

  const plain = await post({ name: "Automated Check" }, { json: false });
  const html = await plain.text();
  check("Without JavaScript, a refused request gets a page that lists the problems and leads back", plain.status === 400 && plain.headers.get("content-type").includes("text/html") && html.includes("The request was not sent") && html.includes("Email is required.") && html.includes("Go back to the form"), plain.status);

  const statuses = [];
  let retry = null;
  for (let i = 0; i < 6; i++) {
    const r = await post({ name: "Automated Check" }, { ip: client(9) });
    statuses.push(r.status);
    retry = r.headers.get("retry-after");
  }
  check("Request limit: the sixth request in 15 minutes from one address is refused", statuses.join() === "400,400,400,400,400,429" && Number(retry) > 0, statuses);
  const refused = await (await post({ name: "Automated Check" }, { ip: client(9) })).json();
  check("Request limit: the message gives the real waiting time in minutes", /try again in about \d+ minutes?\./.test(refused.error), refused.error);

  // The contact form posted by a browser without JavaScript.
  const contactPost = (fields, ip) => fetch(`${base}/api/contact`, { method: "POST", redirect: "manual", headers: { "content-type": "application/x-www-form-urlencoded", "x-forwarded-for": ip, accept: "text/html" }, body: new URLSearchParams(fields).toString() });
  const bad = await contactPost({ name: "Automated Check", message: "Automated check. Not a real message." }, client(11));
  const badHtml = await bad.text();
  check("Contact form without JavaScript: a refused message gets a page that lists the problems and leads back", bad.status === 400 && bad.headers.get("content-type").includes("text/html") && badHtml.includes("The message was not sent") && badHtml.includes("Email is required.") && badHtml.includes('href="/contact"'), bad.status);
  const robot = await contactPost({ gotcha: "I am a robot", name: "Robot" }, client(11));
  check("Contact form without JavaScript: the spam trap answers as sent, and nothing is sent", robot.status === 303 && (robot.headers.get("location") ?? "").endsWith("/contact/sent") && (await inbox()).length === before, robot.status);
}

// 5. Contact form: work email is required, phone is optional.
{
  const { page, close } = await open("/contact", { ip: client(4) });
  check("Contact form: work email is required and phone is marked optional", (await page.locator("#contact-email").getAttribute("required")) !== null && (await page.locator("#contact-phone").getAttribute("required")) === null && (await page.locator('label[for="contact-phone"]').innerText()).includes("optional"));
  await page.locator("#contact-name").fill("Automated Check");
  await page.locator("#contact-email").fill("check@example.com");
  await page.locator("#contact-phone").fill("12");
  await page.locator("#contact-projectStage").selectOption({ index: 1 });
  await page.locator("#contact-message").fill("Automated check of the error messages. Not a real message.");
  await page.locator("form.d-form button[type=submit]").click();
  await page.waitForSelector(".d-error-summary", { timeout: 15000 }).catch(() => {});
  const href = await page.locator(".d-error-summary a").first().getAttribute("href").catch(() => null);
  check("Contact form: a refused message shows a list that links to the field, and keeps what was typed", href === "#contact-phone" && (await page.locator("#contact-name").inputValue()) === "Automated Check", href);
  await close();
}

// 6. Analytics events of the medicine and of the contact links. No personal data, and nothing is sent anywhere by this check.
{
  const { page, close } = await open("/preview?bar=off");
  const stage = page.locator(".d-hero-grid");
  await stage.getByRole("button", { name: "Capsule", exact: true }).click();
  await stage.getByRole("button", { name: "Open the capsule", exact: true }).click();
  await stage.getByRole("button", { name: "Close the capsule", exact: true }).click();
  await stage.locator(".med-table tbody button").first().click();
  const recorded = await events(page);
  check("Analytics: choosing a form and opening the medicine are recorded (opened twice: the button, then a part)", recorded.map((e) => `${e.name}:${e.dosage_form}`).join() === "form_chosen:capsule,medicine_opened:capsule,medicine_opened:capsule", recorded);

  // The site shows no phone, WhatsApp or email link until the owner supplies them, so three test links are added to this page only.
  await page.evaluate(() => {
    const add = (parent, href) => { const a = document.createElement("a"); a.href = href; a.textContent = "test link"; a.addEventListener("click", (e) => e.preventDefault()); document.querySelector(parent).append(a); return a; };
    add("footer", "tel:+10000000000").click();
    add("main", "https://wa.me/10000000000").click();
    add("header", "mailto:test@example.com").click();
    add("main", "/contact").click();
  });
  const clicks = (await events(page)).filter((e) => e.name === "contact_clicked");
  check("Analytics: phone, WhatsApp and email clicks are recorded by kind and place, without the number or address", clicks.map((e) => `${e.method}:${e.location}`).join() === "phone:footer,whatsapp:page,email:header" && !JSON.stringify(clicks).includes("1000") && !JSON.stringify(clicks).includes("example.com"), clicks);
  await close();
}

// 7. Complete requests. Only against the test server, where email stays on this computer.
if (mail) {
  // With JavaScript.
  {
    const { page, close } = await open("/rfq?dosage_form=dry_powders", { ip: client(5) });
    await choose(page, "project_stage", "tech_transfer");
    await choose(page, "markets", "india");
    await pickCountry(page, "rfq-other_markets", "oman");
    await move(page, "Continue");
    await choose(page, "services", "stability");
    await choose(page, "services", "dossier");
    await page.locator("#rfq-requirements").fill("Automated check of a complete request.\nSecond line.");
    await move(page, "Continue");
    await page.locator("#rfq-name").fill("Automated Check");
    await page.locator("#rfq-email").fill("Check@Example.com");
    await page.locator("#rfq-company").fill("Example Pharma");
    await pickCountry(page, "rfq-country", "saudi");
    await page.locator("#rfq-phone").fill("051 234 5678");
    await Promise.all([page.waitForURL(/\/rfq\/sent$/, { timeout: 20000 }).catch(() => {}), page.locator('#rfq-form button[type="submit"]').click()]);
    await page.waitForTimeout(500);
    const sent = new URL(page.url()).pathname === "/rfq/sent";
    const facts = sent ? await page.evaluate((key) => ({ h1: document.querySelector("h1")?.textContent, robots: document.querySelector('meta[name="robots"]')?.content ?? "", text: document.querySelector("main").innerText, draft: localStorage.getItem(key) }), DRAFT_KEY) : {};
    check("A complete request goes to the “request received” page", sent && facts.h1.includes("received your request"), page.url());
    check("The received page says what happens next, promises no response time and is not indexed", sent && facts.text.includes("What happens next") && facts.text.includes("We reply by email") && !/within \d+|\d+ (hours|business days|working days)|shortly|same day/i.test(facts.text) && facts.robots.includes("noindex"), facts.robots);
    check("The saved answers are deleted from the device after sending", sent && facts.draft === null, facts.draft);

    const recorded = await events(page);
    const names = recorded.map((e) => e.name).join();
    const last = recorded.at(-1) ?? {};
    check("Analytics: quote started, step 1 and step 2 finished, quote sent, in that order", names === "quote_started,quote_step_finished,quote_step_finished,quote_sent" && recorded[0].prefilled === true && recorded[1].step === 1 && recorded[2].step_name === "need", names);
    check("Analytics: the sent event carries the fixed answers only", last.dosage_form === "dry_powders" && last.project_stage === "tech_transfer" && last.services === "stability,dossier" && last.markets === "india" && Object.keys(last).sort().join() === "dosage_form,markets,name,project_stage,services", last);
    check("Analytics: nothing the visitor typed is in any event", !PERSONAL.some((part) => JSON.stringify(recorded).includes(part)), recorded);

    const messages = await inbox();
    const message = messages.at(-1) ?? {};
    const body = String(message.text ?? "");
    check("One email reaches the test inbox, addressed to the test address, with the visitor's email as reply-to", messages.length === 1 && [].concat(message.to).join() === "inbox@example.com" && [].concat(message.reply_to ?? message.replyTo).join() === "check@example.com", { count: messages.length, to: message.to, reply: message.reply_to ?? message.replyTo });
    const expected = ["Automated Check", "check@example.com", "Example Pharma", "Saudi Arabia", "+966512345678", "Dry powders or sachets", "Technology transfer", "India, Oman", "Stability studies, CTD dossier", "Automated check of a complete request.\nSecond line."];
    const missing = expected.filter((part) => !body.includes(part));
    check("The email has every answer in words: product, need and contact", missing.length === 0, missing);
    const reference = /\[(NLX-\d{6}-[A-Z2-9]{4})\]$/.exec(String(message.subject))?.[1] ?? "";
    check("The email subject names the company, the dosage form and the sender, and ends with a reference", message.subject === `Quote request: Example Pharma, Dry powders or sachets (Automated Check) [${reference}]` && reference !== "" && body.includes(`Reference\n${reference}`), message.subject);
    const logo = [].concat(message.attachments ?? [])[0] ?? {};
    check("The logo travels inside the email, and the email carries its own id so Gmail does not fold enquiries together", String(message.html).includes(`src="cid:${logo.content_id}"`) && String(logo.content ?? "").length > 2000 && !String(message.html).includes("https://www.noralixlabs.com/logo.png") && message.headers?.["X-Entity-Ref-ID"] === reference, { cid: logo.content_id, headers: message.headers });

    // The visitor gets a confirmation with the same reference, and without anything they typed freely.
    const confirmations = await visitorMail();
    const confirmation = confirmations.at(-1) ?? {};
    const said = `${confirmation.text}\n${confirmation.html}`;
    check("The visitor receives one confirmation, at the address they gave, with the same reference", confirmations.length === 1 && [].concat(confirmation.to).join() === "check@example.com" && confirmation.subject === `We have received your quote request [${reference}]`, { count: confirmations.length, to: confirmation.to, subject: confirmation.subject });
    check("A reply to the confirmation goes to the address shown on the site, not to the visitor", [].concat(confirmation.reply_to ?? confirmation.replyTo).join() === "noralixl@zohomail.in" && confirmation.headers?.["Auto-Submitted"] === "auto-generated", { reply: confirmation.reply_to ?? confirmation.replyTo, headers: confirmation.headers });
    check("The confirmation repeats the fixed choices and says what happens next", ["Thank you, Automated Check.", "Dry powders or sachets", "Technology transfer", "Stability studies, CTD dossier", "We reply by email"].every((part) => said.includes(part)));
    check("The confirmation repeats nothing the visitor typed freely, and promises no response time", !["Automated check of a complete request", "Example Pharma", "Oman", "+966512345678"].some((part) => said.includes(part)) && !/within \d+|\d+ (hours|business days|working days)|shortly|same day|24\/7/i.test(String(confirmation.text)));
    check("The email has a reply button and clickable email and phone", String(message.html).includes("Reply to Automated Check</a>") && String(message.html).includes('href="mailto:check@example.com?') && String(message.html).includes('href="tel:+966512345678"'));
    await close();
  }

  // Without JavaScript: the three steps are one form, and the browser posts it.
  {
    const { page, close } = await open("/rfq", { js: false, ip: client(6) });
    const shown = await page.locator(".d-quote-step").evaluateAll((steps) => steps.map((s) => getComputedStyle(s).display !== "none"));
    const moveButtons = await page.locator(".d-quote-move").evaluateAll((b) => b.filter((x) => getComputedStyle(x).display !== "none").length);
    check("Without JavaScript: all three steps show as one form, without the step buttons", shown.join() === "true,true,true" && moveButtons === 0, { shown, moveButtons });
    await choose(page, "dosage_form", "capsules");
    await choose(page, "project_stage", "development");
    await choose(page, "markets", "uae");
    await choose(page, "services", "formulation");
    await page.locator("#rfq-requirements").fill("Automated check without JavaScript. Not a real request.");
    await page.locator("#rfq-name").fill("Automated Check");
    await page.locator("#rfq-email").fill("plain@example.com");
    await page.locator("#rfq-company").fill("Example Pharma");
    await page.locator("#rfq-country").selectOption("IN");
    await Promise.all([page.waitForURL(/\/rfq\/sent$/, { timeout: 20000 }).catch(() => {}), page.locator('#rfq-form button[type="submit"]').click()]);
    const messages = await inbox();
    check("Without JavaScript: a complete request is sent and lands on the “request received” page", new URL(page.url()).pathname === "/rfq/sent" && messages.length === 2 && String(messages.at(-1)?.text).includes("plain@example.com"), { url: page.url(), count: messages.length });
    await close();
  }

  // Contact form with JavaScript off: the browser posts the form itself.
  {
    const { page, close } = await open("/contact", { ip: client(8), js: false });
    await page.locator("#contact-name").fill("Automated Check");
    await page.locator("#contact-email").fill("check@example.com");
    await page.locator("#contact-projectStage").selectOption({ index: 1 });
    await page.locator("#contact-message").fill("Automated check without JavaScript. Not a real message.");
    const count = (await inbox()).length;
    await Promise.all([page.waitForURL(/\/contact\/sent/, { timeout: 15000 }).catch(() => {}), page.locator("form.d-form button[type=submit]").click()]);
    const messages = await inbox();
    check("Contact form without JavaScript: a complete message is sent and lands on the “message received” page", new URL(page.url()).pathname === "/contact/sent" && messages.length === count + 1 && String(messages.at(-1)?.text).includes("Automated check without JavaScript") && (await page.locator("h1").innerText()).includes("received your message"), page.url());
    await close();
  }

  // Contact form without a phone number.
  {
    const { page, close } = await open("/contact", { ip: client(7) });
    await page.locator("#contact-name").fill("Automated Check");
    await page.locator("#contact-email").fill("check@example.com");
    await page.locator("#contact-projectStage").selectOption({ index: 1 });
    await page.locator("#contact-message").fill("Automated check of a complete message. Not a real message.");
    await page.locator("form.d-form button[type=submit]").click();
    await page.waitForSelector(".d-form-sent", { timeout: 15000 }).catch(() => {});
    const done = await page.locator(".d-form-sent").innerText().catch(() => "");
    const messages = await inbox();
    const recorded = await events(page);
    check("Analytics: the contact form records the same event as before the redesign, with no personal data", recorded.length === 1 && recorded[0].name === "generate_lead" && !PERSONAL.some((part) => JSON.stringify(recorded).includes(part)), recorded);
    check("Contact form: a message without a phone number is sent, and the reply promise names email only", done.includes("We have received your message") && done.includes("email address") && messages.length === 4 && String(messages.at(-1)?.text).includes("Phone\nNot provided"), { done, count: messages.length });
    await close();
  }
} else {
  console.log("(Complete requests were not sent: no --mail sink was given.)\n");
}

await browser.close();
let failed = 0;
for (const r of results) {
  if (!r.pass) failed++;
  console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.name}${!r.pass && r.detail ? `\n      ${r.detail.slice(0, 900)}` : ""}`);
}
const unexpected = consoleErrors.filter((e) => !/status of 4(00|22|29)/.test(e));
console.log(unexpected.length ? `console errors:\n${[...new Set(unexpected)].join("\n")}` : "console errors: none (besides the refused form requests, which are expected)");
console.log(`\n${results.length - failed} of ${results.length} form checks passed${mail ? "" : " (complete requests not tested)"}`);
process.exit(failed ? 1 : 0);
