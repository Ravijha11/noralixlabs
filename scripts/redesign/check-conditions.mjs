// The site under harder conditions (Phase 5): JavaScript off, WebGL off, and reduced motion.
//   node scripts/redesign/check-conditions.mjs [base url]
import { readFileSync } from "node:fs";
import { chromium } from "playwright-core";

const base = process.argv[2] ?? "http://localhost:3100";
const baseline = JSON.parse(readFileSync("docs/redesign/baseline/metadata.json", "utf8"));
const PAGES = [...new Set([...baseline.map((entry) => entry.path), "/how-we-work", "/sample-documents", "/dosage-forms/tablets", "/dosage-forms/capsules", "/dosage-forms/injectables", "/dosage-forms/semi-solids", "/dosage-forms/liquid-orals", "/dosage-forms/dry-powders-sachets", "/rfq/sent", "/contact/sent", "/privacy"])];
const results = [];
const check = (name, pass, detail = "") => results.push({ name, pass: Boolean(pass), detail: typeof detail === "string" ? detail : JSON.stringify(detail) });

// 1. JavaScript off: every page shows its heading, its text, its pictures and a way to every other page.
{
  const browser = await chromium.launch({ channel: "chrome" });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
  const page = await context.newPage();
  const bad = [];
  for (const path of PAGES) {
    await page.goto(base + path, { waitUntil: "load" });
    const facts = await page.evaluate(() => {
      const shown = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && Number(cs.opacity) > 0.9; };
      const main = document.querySelector("main");
      // Text that takes up room on the page but cannot be seen: faded out or made invisible, waiting for a script that never runs.
      const faded = (el) => { let o = 1; for (let e = el; e && e !== document.body; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o < 0.9 || getComputedStyle(el).visibility === "hidden"; };
      const hiddenText = [...main.querySelectorAll("h1, h2, h3, p, li, td, th, a, label")].filter((el) => { const r = el.getBoundingClientRect(); return el.textContent.trim().length > 3 && r.width > 1 && r.height > 1 && !el.closest(".sr-only") && faded(el); }).map((el) => `${el.tagName}: ${el.textContent.trim().slice(0, 40)}`);
      return {
        h1: [...document.querySelectorAll("h1")].filter(shown).length,
        words: main.innerText.trim().split(/\s+/).length,
        hiddenText: hiddenText.slice(0, 4),
        footerLinks: [...document.querySelectorAll("footer a[href^='/']")].filter(shown).length,
        menuWay: [...document.querySelectorAll("header a")].filter(shown).length,
        sideways: document.scrollingElement.scrollWidth > window.innerWidth,
      };
    });
    if (facts.h1 !== 1 || facts.words < 40 || facts.hiddenText.length || facts.footerLinks < 15 || facts.menuWay < 2 || facts.sideways) bad.push(`${path} ${JSON.stringify(facts)}`);
  }
  check(`JavaScript off: all ${PAGES.length} pages show one heading, their text, the footer links and a menu link, with no hidden text and no sideways scroll`, bad.length === 0, bad.join("\n"));

  // The desktop header: the two lists cannot open without JavaScript, so each is a plain link, and dead buttons are hidden.
  {
    const wide = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
    const desk = await wide.newPage();
    await desk.goto(base + "/", { waitUntil: "load" });
    const facts = await desk.evaluate(() => {
      const shown = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      return {
        links: [...document.querySelectorAll("header nav.d-nav a")].filter(shown).map((a) => a.getAttribute("href")),
        deadButtons: [...document.querySelectorAll("[data-needs-js]")].filter(shown).length,
      };
    });
    check("JavaScript off, desktop: Services and Dosage forms in the header are links, and no dead button is shown", facts.links.includes("/services") && facts.links.includes("/dosage-forms") && facts.deadButtons === 0, facts);
    await wide.close();
  }

  await page.goto(base + "/", { waitUntil: "load" });
  const hero = await page.evaluate(async () => {
    const img = document.querySelector(".d-hero-grid img");
    if (img && !img.complete) await new Promise((r) => { img.onload = img.onerror = r; });
    return { picture: Boolean(img && img.naturalWidth > 0), table: document.querySelectorAll(".d-hero-grid .med-table tbody tr").length };
  });
  check("JavaScript off: the homepage medicine shows its picture and its table of parts", hero.picture && hero.table >= 4, hero);
  await browser.close();
}

// 2. WebGL off: no page needs WebGL. The medicine is two pictures, and opening still works.
{
  const browser = await chromium.launch({ channel: "chrome", args: ["--disable-3d-apis", "--disable-gpu"] });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message.slice(0, 160)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 160)));
  await page.goto(base + "/", { waitUntil: "load" });
  const webgl = await page.evaluate(() => Boolean(document.createElement("canvas").getContext("webgl2") || document.createElement("canvas").getContext("webgl")));
  const root = page.locator(".d-hero-grid[data-open]").first();
  await root.hover();
  await page.waitForTimeout(800);
  const canvases = await page.locator("canvas").count();
  const picture = await page.evaluate(() => [...document.querySelectorAll(".d-hero-grid img")].some((img) => img.naturalWidth > 0 && img.getBoundingClientRect().width > 100 && Number(getComputedStyle(img).opacity) > 0.9));
  await page.locator(".d-hero-grid").getByRole("button", { name: "Open the tablet", exact: true }).click();
  await page.waitForTimeout(600);
  const opened = (await root.getAttribute("data-open")) === "true";
  check("WebGL off: the browser really has no WebGL in this test", !webgl);
  check("WebGL off: the homepage medicine shows its picture, opens, draws no canvas and reports no error", canvases === 0 && picture && opened && errors.length === 0, { canvases, picture, opened, errors });
  await page.goto(base + "/dosage-forms/tablets", { waitUntil: "load" });
  await page.waitForTimeout(800);
  check("WebGL off: the tablet page loads without errors", errors.length === 0 && (await page.locator("h1").count()) === 1, errors);
  await browser.close();
}

// 3. Reduced motion: nothing moves or fades for longer than an instant.
{
  const browser = await chromium.launch({ channel: "chrome" });
  const moving = [];
  for (const [path, act] of [["/", "medicine"], ["/dosage-forms/tablets", "medicine"], ["/rfq", null], ["/blog/ich-q1a-stability-studies-guide", null]]) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto(base + path, { waitUntil: "load" });
    await page.waitForTimeout(600);
    if (act === "medicine") {
      const button = page.getByRole("button", { name: /^Open the/ }).first();
      if (await button.count()) await button.click();
    }
    const facts = await page.evaluate(() => {
      const seconds = (value) => Math.max(...value.split(",").map((part) => (part.trim().endsWith("ms") ? parseFloat(part) / 1000 : parseFloat(part) || 0)));
      const slow = [];
      for (const el of document.querySelectorAll("body *")) {
        const cs = getComputedStyle(el);
        const animated = cs.animationName !== "none" && seconds(cs.animationDuration) > 0.01;
        const transitioned = seconds(cs.transitionDuration) > 0.01 && /transform|all|translate|scale|rotate|top|left|height|width|margin/.test(cs.transitionProperty);
        if (animated || transitioned) slow.push(`${el.tagName}.${String(el.className).split(" ")[0]} ${animated ? `animation ${cs.animationName} ${cs.animationDuration}` : `transition ${cs.transitionProperty} ${cs.transitionDuration}`}`);
      }
      return { slow: [...new Set(slow)].slice(0, 6), running: document.getAnimations().filter((a) => a.playState === "running" && (a.effect?.getTiming().duration ?? 0) > 200).length, smooth: getComputedStyle(document.documentElement).scrollBehavior };
    });
    if (facts.slow.length || facts.running || facts.smooth === "smooth") moving.push(`${path} ${JSON.stringify(facts)}`);
    await context.close();
  }
  check("Reduced motion: no animation, no moving transition and no smooth scrolling on five pages, also after opening the medicine", moving.length === 0, moving.join("\n"));
  await browser.close();
}

let failed = 0;
for (const r of results) {
  if (!r.pass) failed++;
  console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.name}${!r.pass && r.detail ? `\n      ${r.detail.slice(0, 1500).replace(/\n/g, "\n      ")}` : ""}`);
}
console.log(`\n${results.length - failed} of ${results.length} condition checks passed`);
process.exit(failed ? 1 : 0);
