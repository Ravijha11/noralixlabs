// Automated accessibility check with axe-core (WCAG 2.0, 2.1 and 2.2, levels A and AA) on every page and on the main states.
//   node scripts/redesign/check-a11y.mjs [base url]
// An automated check finds only part of the problems. It does not replace a test with a screen reader.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";

const base = process.argv[2] ?? "http://localhost:3100";
const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const baseline = JSON.parse(readFileSync("docs/redesign/baseline/metadata.json", "utf8"));
const PAGES = [...baseline.map((entry) => entry.path), "/how-we-work", "/sample-documents", "/dosage-forms/tablets", "/dosage-forms/capsules", "/dosage-forms/injectables", "/dosage-forms/semi-solids", "/dosage-forms/liquid-orals", "/dosage-forms/dry-powders-sachets", "/rfq/sent", "/contact/sent", "/privacy", "/this-page-does-not-exist", "/preview/system"];

const browser = await chromium.launch({ channel: "chrome" });
const found = [];
let runs = 0;
const audit = async (page, label) => {
  await page.evaluate(axeSource);
  const result = await page.evaluate((tags) => window.axe.run(document, { runOnly: { type: "tag", values: tags }, resultTypes: ["violations", "incomplete"] }), TAGS);
  runs++;
  for (const v of result.violations) found.push({ label, id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map((n) => `${n.target.join(" ")} :: ${(n.failureSummary ?? "").split("\n").slice(1, 2).join(" ").trim()}`) });
  return result;
};
const open = async (path, width) => {
  const context = await browser.newContext({ viewport: { width, height: width < 500 ? 844 : 900 }, reducedMotion: "reduce", extraHTTPHeaders: { "x-forwarded-for": "203.0.113.252" } });
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: "load" });
  await page.waitForTimeout(350);
  return { page, close: () => context.close() };
};

// 1. Every page, on a phone and on a desktop.
for (const path of [...new Set(PAGES)]) {
  for (const width of [390, 1440]) {
    const { page, close } = await open(path, width);
    await audit(page, `${path} at ${width}`);
    await close();
  }
}

// 2. States that only appear after an action.
{
  const { page, close } = await open("/", 1440);
  await page.locator("header.d-header nav button").first().click();
  await audit(page, "/ with the Services list open");
  await page.keyboard.press("Escape");
  const stage = page.locator(".d-hero-grid");
  await stage.getByRole("button", { name: /^Open the/ }).click();
  await stage.locator(".med-table tbody button").first().click();
  await page.waitForTimeout(300);
  await audit(page, "/ with the medicine open and a part chosen");
  await close();
}
{
  const { page, close } = await open("/", 390);
  await page.locator("header.d-header .d-header-menu").click();
  await page.waitForTimeout(300);
  await audit(page, "/ on a phone with the menu open");
  await close();
}
{
  const { page, close } = await open("/rfq", 390);
  const next = () => page.locator('#rfq-form .d-quote-step:not([data-off]) button:has-text("Continue")').click();
  const pick = (name, value) => page.locator(`#rfq-form input[name="${name}"][value="${value}"]`).check({ force: true });
  await next();
  await audit(page, "/rfq step 1 with its error messages");
  await pick("dosage_form", "tablets");
  await pick("project_stage", "stability");
  await pick("markets", "india");
  await next();
  await page.waitForTimeout(200);
  await audit(page, "/rfq step 2");
  await next();
  await audit(page, "/rfq step 2 with its error messages");
  await pick("services", "stability");
  await page.locator("#rfq-requirements").fill("Automated accessibility check. Not a real request.");
  await next();
  await page.waitForTimeout(200);
  await audit(page, "/rfq step 3");
  await page.locator('#rfq-form button[type="submit"]').click();
  await audit(page, "/rfq step 3 with its error messages");
  await page.locator(".d-quote-clear").click();
  await close();
}
{
  const { page, close } = await open("/contact", 1440);
  await page.locator("form.d-form button[type=submit]").click();
  await page.waitForTimeout(300);
  await audit(page, "/contact with its error messages");
  await close();
}
await browser.close();

const byRule = new Map();
for (const f of found) {
  const entry = byRule.get(f.id) ?? { impact: f.impact, help: f.help, where: [], nodes: new Set() };
  entry.where.push(f.label);
  f.nodes.forEach((n) => entry.nodes.add(n));
  byRule.set(f.id, entry);
}
for (const [id, entry] of byRule) {
  console.log(`\nFAIL  ${id} (${entry.impact}): ${entry.help}`);
  console.log(`      on ${entry.where.length} checks: ${entry.where.slice(0, 6).join(" | ")}${entry.where.length > 6 ? " | ..." : ""}`);
  for (const node of [...entry.nodes].slice(0, 8)) console.log(`      - ${node.slice(0, 260)}`);
}
console.log(`\naxe-core ${JSON.parse(readFileSync(createRequire(import.meta.url).resolve("axe-core/package.json"), "utf8")).version}: ${runs} checks (${new Set(PAGES).size} pages at 390 and 1440 px, and 9 states). ${byRule.size === 0 ? "No violations." : `${byRule.size} rules failed.`}`);
process.exit(byRule.size ? 1 : 0);
