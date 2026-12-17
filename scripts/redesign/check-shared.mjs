// Checks for the shared parts (Phase 2): header menus by keyboard, the phone menu, the six-medicine chooser, and sideways scroll.
// node scripts/redesign/check-shared.mjs [base url]   (default http://localhost:3100)
import { chromium } from "playwright-core";

const base = process.argv[2] ?? "http://localhost:3100";
const HOME = `${base}/preview?hero=d&bar=off`;
const SYSTEM = `${base}/preview/system`;
const results = [];
const check = (name, pass, detail = "") => results.push({ name, pass: Boolean(pass), detail: String(detail) });

const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
const open = async (url, width, height = 900) => {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
  const page = await context.newPage();
  page.on("console", (m) => m.type() === "error" && errors.push(`${width}px ${m.text().slice(0, 200)}`));
  page.on("pageerror", (e) => errors.push(`${width}px pageerror ${e.message.slice(0, 200)}`));
  await page.goto(url, { waitUntil: "load" });
  await page.waitForTimeout(600);
  return { page, close: () => context.close() };
};
const focused = (page) => page.evaluate(() => (document.activeElement?.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 60));

// 1. Header menus on a wide screen, keyboard only.
{
  const { page, close } = await open(HOME, 1440);
  const services = page.locator(".d-nav").getByRole("button", { name: "Services" });
  const forms = page.locator(".d-nav").getByRole("button", { name: "Dosage forms" });
  await page.keyboard.press("Tab");
  check("Tab 1 lands on the skip link, which points at the main content", (await page.evaluate(() => document.activeElement?.getAttribute("href"))) === "#main-content" && (await page.locator("#main-content").count()) === 1 && (await page.locator("main").count()) === 1, `main: ${await page.locator("main").count()}`);
  await page.keyboard.press("Tab");
  check("Tab 2 lands on the logo link", (await page.evaluate(() => document.activeElement?.getAttribute("aria-label"))) === "Noralix Labs home");
  await page.keyboard.press("Tab");
  check("Tab 3 lands on the Services button", (await focused(page)) === "Services", await focused(page));
  check("Services starts closed", (await services.getAttribute("aria-expanded")) === "false");
  await page.keyboard.press("Enter");
  check("Enter opens Services", (await services.getAttribute("aria-expanded")) === "true" && (await page.locator(".d-nav-menu:not([hidden])").count()) === 1);
  check("Open list has the five services and All services", (await page.locator(".d-nav-menu:not([hidden]) a").count()) === 6, await page.locator(".d-nav-menu:not([hidden]) a").count());
  await page.keyboard.press("Tab");
  check("Tab moves into the open list", (await focused(page)) === "Formulation development", await focused(page));
  await page.keyboard.press("Escape");
  check("Escape closes Services", (await services.getAttribute("aria-expanded")) === "false" && (await page.locator(".d-nav-menu:not([hidden])").count()) === 0);
  check("Escape returns focus to the Services button", (await focused(page)) === "Services", await focused(page));
  await page.keyboard.press("Space");
  check("Space opens Services", (await services.getAttribute("aria-expanded")) === "true");
  await forms.click();
  check("Opening Dosage forms closes Services", (await services.getAttribute("aria-expanded")) === "false" && (await forms.getAttribute("aria-expanded")) === "true");
  check("Dosage forms list has six forms and All dosage forms", (await page.locator(".d-nav-menu:not([hidden]) a").count()) === 7, await page.locator(".d-nav-menu:not([hidden]) a").count());
  await page.mouse.click(700, 600);
  check("A click outside closes the list", (await forms.getAttribute("aria-expanded")) === "false");
  await forms.focus();
  await page.keyboard.press("Enter");
  for (let i = 0; i < 8; i++) await page.keyboard.press("Tab");
  check("Tabbing past the list closes it", (await forms.getAttribute("aria-expanded")) === "false", await focused(page));
  check("Menu button is hidden on a wide screen", !(await page.locator(".d-header-menu").isVisible()));
  check("Request a quote is in the header", await page.locator(".d-header-quote").isVisible());
  const targets = await page.evaluate(() => [...document.querySelectorAll(".d-header a, .d-header button")].filter((el) => el.offsetParent).map((el) => Math.round(el.getBoundingClientRect().height)));
  check("Header targets are at least 44 px high", Math.min(...targets) >= 44, targets.join(","));
  await close();
}

// 2. Phone menu.
{
  const { page, close } = await open(HOME, 390, 844);
  const menu = page.locator(".d-header-menu");
  check("Phone: Menu button is shown, nav is hidden", (await menu.isVisible()) && !(await page.locator(".d-nav").isVisible()));
  await menu.focus();
  await page.keyboard.press("Enter");
  const dialog = page.locator("dialog.d-menu");
  check("Phone: Enter opens the menu", await dialog.evaluate((el) => el.open));
  const box = await dialog.boundingBox();
  check("Phone: menu fills the screen", box && box.width >= 390 && box.height >= 840, box ? `${Math.round(box.width)}x${Math.round(box.height)}` : "none");
  check("Phone: focus is inside the menu", await page.evaluate(() => document.querySelector("dialog.d-menu").contains(document.activeElement)));
  check("Phone: page behind cannot be reached (modal)", await dialog.evaluate((el) => el.matches(":modal")));
  check("Phone: quote button is at the bottom of the menu", await dialog.locator(".d-menu-foot .d-btn").isVisible());
  const foot = await dialog.locator(".d-menu-foot").boundingBox();
  check("Phone: bottom block touches the bottom edge", foot && Math.abs(foot.y + foot.height - 844) < 2, foot ? Math.round(foot.y + foot.height) : "none");
  // The list is left out when there is nothing to show; when it is shown, every row is a working link.
  const contactLinks = await dialog.locator(".d-contact-list").evaluateAll((lists) => lists.map((list) => [...list.querySelectorAll("a")].map((a) => a.getAttribute("href"))));
  check("Phone: no empty contact list is shown, and the phone link dials the business number", contactLinks.every((links) => links.length > 0) && contactLinks.flat().filter((href) => href.startsWith("tel:")).every((href) => href === "tel:+919630693905"), JSON.stringify(contactLinks));
  await dialog.locator("summary", { hasText: "Dosage forms" }).click();
  check("Phone: Dosage forms opens its six links and All dosage forms", (await dialog.locator("details[open] li a").count()) === 7, await dialog.locator("details[open] li a").count());
  await page.keyboard.press("Escape");
  check("Phone: Escape closes the menu", !(await dialog.evaluate((el) => el.open)));
  check("Phone: focus returns to the Menu button", (await focused(page)) === "Menu", await focused(page));
  check("Phone: Menu button reports closed", (await menu.getAttribute("aria-expanded")) === "false");
  await menu.click();
  await dialog.getByRole("button", { name: "Close" }).click();
  check("Phone: Close button closes the menu", !(await dialog.evaluate((el) => el.open)));
  await close();
}

// 3. Six medicines.
{
  const { page, close } = await open(HOME, 1440);
  const stage = page.locator(".d-hero-grid");
  const choices = stage.locator(".med-form");
  check("Six dosage forms are listed", (await choices.count()) === 6, await choices.count());
  const expected = { Tablet: ["tablet", 5], Capsule: ["capsule", 2], Injectable: ["vial", 4], "Semi-solid": ["tube", 4], "Liquid oral": ["bottle", 2], "Dry powder": ["sachet", 2] };
  for (const [name, [object, parts]] of Object.entries(expected)) {
    await stage.getByRole("button", { name, exact: true }).click();
    const pressed = await stage.getByRole("button", { name, exact: true }).getAttribute("aria-pressed");
    const rows = await stage.locator(".med-table tbody tr").count();
    const openButton = stage.getByRole("button", { name: `Open the ${object}`, exact: true });
    const ok = pressed === "true" && rows === parts && (await openButton.count()) === 1;
    await openButton.click();
    const closeLabel = await stage.getByRole("button", { name: `Close the ${object}`, exact: true }).count();
    await stage.locator(".med-table tbody button").first().click();
    const detail = (await stage.locator(".med-detail h3").textContent()) ?? "";
    const link = await stage.locator(".med-detail a").getAttribute("href");
    check(`${name}: chosen, ${parts} parts, opens, a part explains itself with a service link`, ok && closeLabel === 1 && detail.length > 0 && link?.startsWith("/services/"), `rows ${rows}, detail "${detail}", link ${link}`);
  }
  await stage.getByRole("button", { name: "Injectable", exact: true }).click();
  const note = (await stage.locator(".med-note").textContent()) ?? "";
  check("Injectable: note says no sterile manufacturing, and no picture is captioned Illustrative", note.includes("We do not offer sterile manufacturing.") && !/illustrative/i.test(await page.locator("body").innerText()), note);
  await stage.getByRole("button", { name: "Tablet", exact: true }).click();
  check("Choosing a form resets to closed with no part chosen", (await stage.getByRole("button", { name: "Open the tablet" }).count()) === 1 && (await stage.locator(".med-detail h3").count()) === 0);
  // keyboard
  await stage.getByRole("button", { name: "Tablet", exact: true }).focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  check("Keyboard: Tab then Enter chooses the next form", (await stage.getByRole("button", { name: "Capsule", exact: true }).getAttribute("aria-pressed")) === "true");
  await close();
}

// 4. No sideways scroll, both pages.
for (const [label, url] of [["home", HOME], ["shared parts", SYSTEM]]) {
  const out = [];
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    const { page, close } = await open(url, width);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    out.push(`${width}:${over > 0 ? `OVER ${over}` : "ok"} (${height}px tall)`);
    if (over > 0) check(`${label} at ${width}px has no sideways scroll`, false, `over by ${over}px`);
    await close();
  }
  check(`${label}: no sideways scroll at 360 to 1920`, !out.some((x) => x.includes("OVER")), out.join("  "));
}

// 5. Shared-parts page: fields.
{
  const { page, close } = await open(SYSTEM, 1440);
  const email = page.locator("#sys-email");
  check("Error field is marked invalid and tied to its message", (await email.getAttribute("aria-invalid")) === "true" && (await page.locator(`#${(await email.getAttribute("aria-describedby")).split(" ").pop().replace(/:/g, "\\:")}`).textContent()).startsWith("Error:"));
  check("Error summary links to the field", (await page.locator(".d-error-summary a").getAttribute("href")) === "#sys-email");
  const unlabelled = await page.evaluate(() => [...document.querySelectorAll(".d-form input, .d-form select, .d-form textarea")].filter((el) => !el.labels || el.labels.length === 0).length);
  check("Every field has a label", unlabelled === 0, unlabelled);
  check("One h1 on the page", (await page.locator("h1").count()) === 1);
  check("Robots: noindex", ((await page.locator('meta[name="robots"]').getAttribute("content")) ?? "").includes("noindex"));
  await close();
}

// 6. Words the brief bans, on both pages and in every medicine.
{
  const BANNED = ["fda approved", "ich compliant", "gmp certified", "nabl accredited", "state-of-the-art", "world-class", "cutting-edge", "trusted partner", "lorem ipsum", "placeholder"];
  const found = [];
  for (const url of [HOME, SYSTEM]) {
    const { page, close } = await open(url, 1440);
    let text = await page.evaluate(() => document.body.innerText);
    if (url === HOME) {
      for (const name of ["Capsule", "Injectable", "Semi-solid", "Liquid oral", "Dry powder"]) {
        await page.locator(".d-hero-grid").getByRole("button", { name, exact: true }).click();
        for (const row of await page.locator(".d-hero-grid .med-table tbody button").all()) {
          await row.click();
          text += await page.locator(".d-hero-grid").innerText();
        }
      }
    }
    const lower = text.toLowerCase().replace(/picture needed[^\n]*/g, "");
    for (const phrase of BANNED) if (lower.includes(phrase)) found.push(phrase);
    await close();
  }
  check("No banned phrase or placeholder text on the pages", found.length === 0, found.join(", "));
}

await browser.close();
let failed = 0;
for (const r of results) {
  if (!r.pass) failed++;
  console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.name}${r.detail && (!r.pass || r.name.includes("sideways") || r.name.includes("targets")) ? `  [${r.detail}]` : ""}`);
}
console.log(errors.length ? `console errors:\n${[...new Set(errors)].join("\n")}` : "console errors: none");
console.log(`${results.length - failed} of ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
