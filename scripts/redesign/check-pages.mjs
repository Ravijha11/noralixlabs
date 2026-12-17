// Checks for every page (Phase 3): one h1, header and footer, no sideways scroll at six widths, links and in-page anchors,
// labelled fields, the stage chooser with and without JavaScript, and a comparison with the baseline.
// The forms are checked by scripts/redesign/check-forms.mjs.
// node scripts/redesign/check-pages.mjs [base url]   (default http://localhost:3100)
import { readFileSync } from "node:fs";
import { chromium } from "playwright-core";

const base = process.argv[2] ?? "http://localhost:3100";
const SITE = "https://www.noralixlabs.com";
const WIDTHS = [360, 390, 768, 1024, 1440, 1920];
const NEW_PAGES = ["/how-we-work", "/sample-documents", "/dosage-forms/tablets", "/dosage-forms/capsules", "/dosage-forms/injectables", "/dosage-forms/semi-solids", "/dosage-forms/liquid-orals", "/dosage-forms/dry-powders-sachets"];
const BANNED = ["fda approved", "ich compliant", "gmp certified", "nabl accredited", "state-of-the-art", "world-class", "cutting-edge", "trusted partner", "lorem ipsum", "placeholder", "picture needed", "coming soon", "todo"];

const baseline = JSON.parse(readFileSync("docs/redesign/baseline/metadata.json", "utf8"));
// Shown after a quote request is sent. It must stay out of search results.
const NOINDEX_PAGES = ["/rfq/sent", "/contact/sent"];
const paths = [...baseline.map((entry) => entry.path), ...NEW_PAGES, ...NOINDEX_PAGES];
const results = [];
const check = (name, pass, detail = "") => results.push({ name, pass: Boolean(pass), detail: String(detail) });
const errors = [];

const browser = await chromium.launch({ channel: "chrome" });
const open = async (path, width, height = 900, options = {}) => {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce", ...options });
  const page = await context.newPage();
  page.on("console", (m) => m.type() === "error" && errors.push(`${path} ${width}px ${m.text().slice(0, 200)}`));
  page.on("pageerror", (e) => errors.push(`${path} ${width}px pageerror ${e.message.slice(0, 200)}`));
  const response = await page.goto(base + path, { waitUntil: "load" });
  await page.waitForTimeout(300);
  return { page, status: response?.status() ?? 0, close: () => context.close() };
};

// 1. Every page: structure, metadata, links, words.
const changes = [];
const heights = {};
const linkTargets = new Map();
const ids = new Map();
const titles = new Map();
for (const path of paths) {
  const { page, status, close } = await open(path, 1024);
  const facts = await page.evaluate(() => {
    const meta = (selector, attribute = "content") => document.querySelector(selector)?.getAttribute(attribute) ?? "";
    const types = [];
    for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
      try {
        const walk = (node) => {
          if (Array.isArray(node)) return node.forEach(walk);
          if (node && typeof node === "object") {
            if (node["@graph"]) walk(node["@graph"]);
            else if (node["@type"]) types.push(node["@type"]);
          }
        };
        walk(JSON.parse(script.textContent));
      } catch {
        types.push("INVALID");
      }
    }
    return {
      title: document.title,
      description: meta('meta[name="description"]'),
      canonical: meta('link[rel="canonical"]', "href"),
      robots: meta('meta[name="robots"]'),
      h1: [...document.querySelectorAll("h1")].map((h) => h.textContent.trim().replace(/\s+/g, " ")),
      mains: document.querySelectorAll("main").length,
      header: document.querySelectorAll("header.d-header").length,
      footer: document.querySelectorAll("footer").length,
      types,
      links: [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")),
      ids: [...document.querySelectorAll("[id]")].map((el) => el.id),
      unlabelled: [...document.querySelectorAll("main input:not([type=hidden]):not(.d-trap), main select, main textarea")].filter((el) => !el.labels || el.labels.length === 0).length,
      skipped: (() => {
        let last = 0;
        const bad = [];
        for (const h of document.querySelectorAll("main h1, main h2, main h3, main h4")) {
          const level = Number(h.tagName[1]);
          if (last && level > last + 1) bad.push(`${h.tagName} "${h.textContent.trim().slice(0, 30)}" after h${last}`);
          last = level;
        }
        return bad;
      })(),
      emptyLinks: [...document.querySelectorAll("a")].filter((a) => !a.textContent.trim() && !a.getAttribute("aria-label") && !a.querySelector("img[alt]:not([alt=''])")).length,
      text: document.body.innerText,
      height: document.documentElement.scrollHeight,
    };
  });
  heights[path] = facts.height;
  ids.set(path, new Set(facts.ids));
  for (const href of facts.links) if (href.startsWith("/") || href.startsWith("#")) linkTargets.set(`${path} -> ${href}`, { from: path, href });
  const problems = [];
  if (status !== 200) problems.push(`status ${status}`);
  if (facts.h1.length !== 1) problems.push(`${facts.h1.length} h1`);
  if (facts.mains !== 1) problems.push(`${facts.mains} main`);
  if (facts.header !== 1 || facts.footer !== 1) problems.push(`header ${facts.header}, footer ${facts.footer}`);
  if (!facts.title || facts.title.length > 65) problems.push(`title ${facts.title.length} chars`);
  if (!facts.description || facts.description.length > 160) problems.push(`description ${facts.description.length} chars`);
  if (titles.has(facts.title)) problems.push(`same title as ${titles.get(facts.title)}`);
  titles.set(facts.title, path);
  if (facts.canonical !== SITE + (path === "/" ? "" : path) && facts.canonical !== SITE + path) problems.push(`canonical ${facts.canonical}`);
  if (facts.types.includes("INVALID")) problems.push("invalid JSON-LD");
  if (facts.unlabelled) problems.push(`${facts.unlabelled} fields without a label`);
  if (facts.skipped.length) problems.push(`heading levels skipped: ${facts.skipped.join("; ")}`);
  if (facts.emptyLinks) problems.push(`${facts.emptyLinks} links without text`);
  const lower = facts.text.toLowerCase();
  const found = BANNED.filter((phrase) => lower.includes(phrase));
  if (found.length) problems.push(`banned words: ${found.join(", ")}`);
  check(`${path}: page structure, metadata and words`, problems.length === 0, problems.join(" | "));

  const before = baseline.find((entry) => entry.path === path);
  if (before) {
    const same = (label, a, b) => a !== b && changes.push(`${path}: ${label} changed\n      was: ${a}\n      now: ${b}`);
    same("title", before.title, facts.title);
    same("description", before.description, facts.description);
    same("canonical", before.canonical, facts.canonical);
    same("robots", before.robots, facts.robots);
    same("h1", before.h1, facts.h1[0]);
    same("schema types", [...before.schemaTypes].sort().join(", "), [...new Set(facts.types.flat())].sort().join(", "));
  } else if (NOINDEX_PAGES.includes(path)) {
    check(`${path}: has its own canonical and is kept out of search results`, facts.canonical === SITE + path && facts.robots.includes("noindex"), `${facts.canonical} | ${facts.robots}`);
  } else {
    const types = [...new Set(facts.types.flat())].sort().join(", ");
    check(`${path}: new page has its own canonical, is indexable and has breadcrumb data`, facts.canonical === SITE + path && !facts.robots.includes("noindex") && types.includes("BreadcrumbList"), `${facts.canonical} | ${facts.robots} | ${types}`);
  }
  await close();
}
check("Titles, descriptions, canonicals and robots of the 21 existing pages match the baseline", !changes.some((c) => /: (title|description|canonical|robots) changed/.test(c)), changes.filter((c) => /: (title|description|canonical|robots) changed/.test(c)).join("\n"));
check("Schema types of the 21 existing pages match the baseline", !changes.some((c) => c.includes("schema types changed")), changes.filter((c) => c.includes("schema types changed")).join("\n"));
check("Homepage is at most 8,000 px tall at 1,024 px", heights["/"] <= 8000, `${heights["/"]} px`);

// 2. Links between pages and inside pages.
{
  const known = new Map();
  const broken = [];
  for (const { from, href } of linkTargets.values()) {
    const [target, hash] = href.split("#");
    const pathOnly = (target || from).split("?")[0];
    if (!known.has(pathOnly)) {
      const response = await fetch(base + pathOnly, { redirect: "manual" });
      known.set(pathOnly, response.status);
    }
    if (known.get(pathOnly) !== 200) broken.push(`${from} -> ${href} (${known.get(pathOnly)})`);
    else if (hash && ids.has(pathOnly) && !ids.get(pathOnly).has(hash)) broken.push(`${from} -> ${href} (no element with this id)`);
  }
  check(`Internal links and in-page anchors resolve (${linkTargets.size} links, ${known.size} targets)`, broken.length === 0, broken.slice(0, 12).join("\n"));
}

// 3. No sideways scroll.
{
  const over = [];
  for (const path of paths) {
    for (const width of WIDTHS) {
      const { page, close } = await open(path, width);
      const by = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (by > 0) over.push(`${path} at ${width}: over by ${by}px`);
      await close();
    }
  }
  check(`No sideways scroll on ${paths.length} pages at ${WIDTHS.join(", ")} px`, over.length === 0, over.join("\n"));
}

// 4. Homepage: the stage chooser, with and without JavaScript.
{
  const { page, close } = await open("/", 1440);
  const shown = () => page.evaluate(() => [...document.querySelectorAll(".d-stage-item")].filter((el) => el.offsetParent).map((el) => el.dataset.stage));
  check("Stage chooser: one stage is shown at first", (await shown()).join() === "concept", (await shown()).join());
  await page.locator('.d-stages-pick input[value="stability"]').check({ force: true });
  check("Stage chooser: choosing Stability shows only that stage", (await shown()).join() === "stability", (await shown()).join());
  const link = await page.locator('.d-stage-item[data-stage="stability"] a.d-btn').getAttribute("href");
  check("Stage chooser: the quote link carries the stage", link === "/rfq?project_stage=stability", link);
  await page.locator(".d-stages-pick input").first().focus();
  await page.keyboard.press("ArrowRight");
  check("Stage chooser: arrow keys move the choice", (await shown()).join() === "development", (await shown()).join());
  // Every medicine offered in the hero must have its two pictures, and choosing it must show a loaded picture.
  {
    const offered = await page.locator(".d-hero .med-form").allInnerTexts();
    const broken = [];
    for (const name of offered) {
      await page.locator(".d-hero").getByRole("button", { name, exact: true }).click();
      await page.waitForTimeout(250);
      const ok = await page.evaluate(async () => {
        const img = [...document.querySelectorAll(".d-hero-grid .med-viewport img")].find((el) => Number(getComputedStyle(el).opacity) > 0.9);
        if (!img) return false;
        if (!img.complete) await new Promise((done) => { img.onload = img.onerror = done; });
        return img.naturalWidth > 0;
      });
      if (!ok) broken.push(name);
    }
    check("Homepage: every medicine offered in the hero has a picture, and a form without pictures is not offered", offered.length >= 2 && broken.length === 0 && !offered.includes("Liquid oral"), "offered: " + offered.join(", ") + "; without a picture: " + (broken.join(", ") || "none"));
  }
  check("Homepage: the brief's sections are present in order", await page.evaluate(() => {
    const order = [".d-hero", ".d-where", ".d-receive", ".d-scope", ".d-start"].map((s) => document.querySelector(s)?.getBoundingClientRect().top ?? -1);
    return order.every((top, i) => top >= 0 || i === 0) && order.every((top, i) => i === 0 || top > order[i - 1]);
  }));
  await close();

  const plain = await open("/", 1440, 900, { javaScriptEnabled: false });
  const all = await plain.page.evaluate(() => [...document.querySelectorAll(".d-stage-item")].filter((el) => el.offsetParent).length);
  const picker = await plain.page.evaluate(() => Boolean(document.querySelector(".d-stages-pick")?.offsetParent));
  check("Without JavaScript: all six stages are shown as a list and the chooser is hidden", all === 6 && !picker, `${all} shown, chooser visible: ${picker}`);
  const h1 = await plain.page.locator("h1").textContent();
  check("Without JavaScript: the homepage still has its heading, form and links", h1.length > 10 && (await plain.page.locator('form[action="/rfq"]').count()) === 1);
  await plain.close();
}

// 5 and 6. The quote form and the contact form have their own script since Phase 4: scripts/redesign/check-forms.mjs

// 7. Guides: contents list.
{
  const { page, close } = await open("/blog/ich-q1a-stability-studies-guide", 1440);
  const facts = await page.evaluate(() => {
    const links = [...document.querySelectorAll(".d-contents a")].map((a) => a.getAttribute("href").slice(1));
    return { links: links.length, missing: links.filter((id) => !document.getElementById(id)), duplicate: links.length - new Set(links).size, sources: document.querySelectorAll(".d-sources li").length, times: document.querySelectorAll(".d-article-meta time").length };
  });
  check("Guide: every contents link has its heading, with no duplicates", facts.links > 5 && facts.missing.length === 0 && facts.duplicate === 0, JSON.stringify(facts));
  check("Guide: sources and both dates are shown", facts.sources >= 2 && facts.times === 2, JSON.stringify(facts));
  await page.locator(".d-contents a").nth(3).click();
  await page.waitForTimeout(400);
  check("Guide: a contents link moves to its heading", await page.evaluate(() => { const id = location.hash.slice(1); const top = document.getElementById(id)?.getBoundingClientRect().top ?? 999; return top >= 0 && top < 200; }));
  await close();
}

// 8. A page that does not exist.
{
  const { page, status, close } = await open("/this-page-does-not-exist", 1440);
  check("Unknown address: 404 with the header, one h1 and a way back", status === 404 && (await page.locator("header.d-header").count()) === 1 && (await page.locator("h1").count()) === 1 && (await page.locator('main a[href="/"]').count()) >= 1, status);
  await close();
}

await browser.close();
let failed = 0;
for (const r of results) {
  if (!r.pass) failed++;
  console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.name}${r.detail && (!r.pass || r.name.includes("8,000")) ? `\n      ${r.detail.replace(/\n/g, "\n      ")}` : ""}`);
}
const expected404 = errors.filter((e) => !e.includes("this-page-does-not-exist") && !/status of 4(00|22)/.test(e));
console.log(expected404.length ? `console errors:\n${[...new Set(expected404)].join("\n")}` : "console errors: none (besides the refused form requests and the 404 page, which are expected)");
console.log(`\nChanges from the baseline (h1 and others):\n${changes.length ? changes.join("\n") : "none"}`);
console.log(`\nHeights at 1,024 px: ${Object.entries(heights).map(([p, h]) => `${p} ${h}`).join(" | ")}`);
console.log(`\n${results.length - failed} of ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
