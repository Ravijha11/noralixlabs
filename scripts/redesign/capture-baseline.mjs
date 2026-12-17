// Baseline capture for the redesign: node scripts/redesign/capture-baseline.mjs [baseUrl] [outDir]
// Records title, description, canonical, robots, headings and schema types for
// every sitemap URL (plus /privacy), and saves full-page screenshots at 1440 and 390 px.
import { chromium } from "playwright-core";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE = (process.argv[2] ?? "http://localhost:3100").replace(/\/$/, "");
const OUT = process.argv[3] ?? "docs/redesign/baseline";
const SITE = "https://www.noralixlabs.com";
const EXTRA = ["/privacy"];

const xml = await (await fetch(`${BASE}/sitemap.xml`)).text();
const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
for (const p of EXTRA) if (!paths.includes(p)) paths.push(p);

await mkdir(path.join(OUT, "screenshots"), { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const rows = [];

const slug = (p) => (p === "/" ? "home" : p.replace(/^\//, "").replace(/\//g, "__"));

for (const p of paths) {
  const row = { path: p };
  for (const [label, width, height] of [
    ["1440", 1440, 900],
    ["1024", 1024, 768],
    ["390", 390, 844],
  ]) {
    const ctx = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: 1,
      reducedMotion: "reduce",
    });
    const page = await ctx.newPage();
    const res = await page.goto(BASE + p, { waitUntil: "networkidle" });
    if (label === "1440") {
      row.status = res?.status();
      Object.assign(
        row,
        await page.evaluate(() => {
          const meta = (sel, attr = "content") => document.querySelector(sel)?.getAttribute(attr) ?? null;
          const h1 = document.querySelector("h1");
          return {
            title: document.title,
            description: meta('meta[name="description"]'),
            canonical: meta('link[rel="canonical"]', "href"),
            robots: meta('meta[name="robots"]'),
            ogTitle: meta('meta[property="og:title"]'),
            ogImage: meta('meta[property="og:image"]'),
            h1: h1?.textContent?.replace(/\s+/g, " ").trim() ?? null,
            h1Font: h1 ? getComputedStyle(h1).fontFamily.split(",")[0].trim() : null,
            h1Count: document.querySelectorAll("h1").length,
            h2Count: document.querySelectorAll("h2").length,
            h2: [...document.querySelectorAll("h2")].map((h) => h.textContent.replace(/\s+/g, " ").trim()),
            schemaTypes: [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap((s) => {
              try {
                const d = JSON.parse(s.textContent);
                return (Array.isArray(d) ? d : d["@graph"] ?? [d]).map((x) => x["@type"]);
              } catch {
                return ["INVALID"];
              }
            }),
            internalLinks: [...new Set([...document.querySelectorAll("a[href^='/']")].map((a) => a.getAttribute("href")))].length,
          };
        }),
      );
    }
    row[`height${label}`] = await page.evaluate(() => document.documentElement.scrollHeight);
    row[`overflowX${label}`] = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    if (label !== "1024") {
      await page.screenshot({
        path: path.join(OUT, "screenshots", `${slug(p)}-${label}.jpg`),
        fullPage: true,
        type: "jpeg",
        quality: 55,
      });
    }
    await ctx.close();
  }
  rows.push(row);
  console.log(`${row.status} ${p}  h1=${row.h1Count} h2=${row.h2Count}  h@1024=${row.height1024}`);
}
await browser.close();

await writeFile(path.join(OUT, "metadata.json"), JSON.stringify(rows, null, 2) + "\n");

const esc = (s) => String(s ?? "").replace(/\|/g, "\\|");
const md = [
  "# Baseline metadata",
  "",
  `Captured from a local production build of \`main\` (${new Date().toISOString().slice(0, 10)}). Canonicals are shown as rendered.`,
  "",
  "| Path | Title | Description | Canonical | Robots | H1 | Schema types | Height @1024 |",
  "|---|---|---|---|---|---|---|---|",
  ...rows.map(
    (r) =>
      `| \`${r.path}\` | ${esc(r.title)} | ${esc(r.description)} | ${esc((r.canonical ?? "").replace(SITE, "") || "/")} | ${esc(r.robots ?? "")} | ${esc(r.h1)} | ${esc(r.schemaTypes.join(", "))} | ${r.height1024} |`,
  ),
  "",
];
await writeFile(path.join(OUT, "metadata.md"), md.join("\n"));
console.log(`Saved ${rows.length} pages to ${OUT}`);
