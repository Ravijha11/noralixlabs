// SEO crawl check against a running build: node scripts/qa-crawl.mjs [baseUrl]
// Starts from the sitemap, follows internal links, and fails on any SEO error.
const BASE = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const SITE = "https://www.noralixlabs.com";
const errors = [];
const warn = [];
const titles = new Map();
const descs = new Map();

const toLocal = (u) => u.replace(SITE, BASE);
const fail = (page, msg) => errors.push(`${page}: ${msg}`);

async function get(path, opts = {}) {
  return fetch(BASE + path, { redirect: "manual", ...opts });
}

function attr(tag, name) {
  const m = tag.match(new RegExp(`${name}="([^"]*)"`, "i"));
  return m ? m[1] : null;
}

const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");

const sitemapXml = await (await get("/sitemap.xml")).text();
const sitemapUrls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (sitemapUrls.length === 0) fail("/sitemap.xml", "no URLs");

const robots = await (await get("/robots.txt")).text();
if (!/Sitemap: https:\/\/www\.noralixlabs\.com\/sitemap\.xml/.test(robots)) fail("/robots.txt", "missing sitemap line");
if (/Disallow: \/\s*$/m.test(robots)) fail("/robots.txt", "disallows everything");
const llms = await get("/llms.txt");
if (llms.status !== 200) fail("/llms.txt", `status ${llms.status}`);

const queue = sitemapUrls.map((u) => new URL(u).pathname);
const seen = new Set();
const linkTargets = new Map(); // path -> first page linking to it

while (queue.length) {
  const path = queue.shift();
  if (seen.has(path)) continue;
  seen.add(path);
  const res = await get(path);
  const inSitemap = sitemapUrls.includes(path === "/" ? SITE : SITE + path);
  if (res.status !== 200) {
    if ([301, 308].includes(res.status)) {
      const to = res.headers.get("location");
      if (inSitemap) fail(path, `in sitemap but redirects to ${to}`);
      else warn.push(`${path} -> ${res.status} ${to} (linked from ${linkTargets.get(path)})`);
    } else fail(path, `status ${res.status} (linked from ${linkTargets.get(path) ?? "sitemap"})`);
    continue;
  }
  const html = await res.text();
  const head = html.split("</head>")[0];

  const title = decode(head.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
  if (!title) fail(path, "missing <title>");
  else {
    if (title.length > 65) fail(path, `title ${title.length} chars: ${title}`);
    if (titles.has(title)) fail(path, `duplicate title with ${titles.get(title)}`);
    titles.set(title, path);
  }
  const descTag = head.match(/<meta name="description"[^>]*>/)?.[0];
  const desc = descTag ? decode(attr(descTag, "content") ?? "") : "";
  if (!desc) fail(path, "missing meta description");
  else {
    if (desc.length > 160) fail(path, `description ${desc.length} chars`);
    if (descs.has(desc)) fail(path, `duplicate description with ${descs.get(desc)}`);
    descs.set(desc, path);
  }

  const robotsMeta = head.match(/<meta name="robots"[^>]*>/)?.[0] ?? "";
  const noindex = /noindex/i.test(robotsMeta);
  if (noindex && inSitemap) fail(path, "noindex page listed in sitemap");
  if (!noindex && !inSitemap) fail(path, "indexable page missing from sitemap");

  const canonTag = head.match(/<link rel="canonical"[^>]*>/)?.[0];
  const canonical = canonTag ? attr(canonTag, "href") : null;
  const expected = path === "/" ? SITE : SITE + path;
  if (canonical !== expected) fail(path, `canonical ${canonical} (expected ${expected})`);

  for (const p of ["og:title", "og:description", "og:image", "og:url"]) {
    if (!head.includes(`property="${p}"`)) fail(path, `missing ${p}`);
  }
  const ogImg = head.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  if (ogImg) {
    const r = await fetch(toLocal(decode(ogImg)));
    if (r.status !== 200 || !(r.headers.get("content-type") ?? "").startsWith("image/")) fail(path, `og:image ${r.status}`);
  }

  const body = html.slice(html.indexOf("<body"));
  const h1s = body.match(/<h1[\s>]/g) ?? [];
  if (h1s.length !== 1) fail(path, `${h1s.length} <h1> elements`);
  const mains = body.match(/<main[\s>]/g) ?? [];
  if (mains.length !== 1) fail(path, `${mains.length} <main> elements`);

  for (const img of body.match(/<img[^>]*>/g) ?? []) {
    if (!/\salt="[^"]+"/.test(img) && !/aria-hidden="true"/.test(img)) fail(path, `img without alt: ${img.slice(0, 90)}`);
    const src = attr(img, "src");
    if (src && /^https?:\/\//.test(src) && !src.startsWith(SITE)) fail(path, `third-party image ${src}`);
  }

  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(m[1]);
      const t = data["@type"];
      if (["FAQPage", "AggregateRating", "LocalBusiness", "Review"].includes(t)) fail(path, `disallowed schema ${t}`);
      if (JSON.stringify(data).includes("SearchAction")) fail(path, "SearchAction in schema");
    } catch {
      fail(path, "invalid JSON-LD");
    }
  }
  const orgs = (html.match(/"@context":"https:\/\/schema\.org","@type":"Organization"/g) ?? []).length;
  if (orgs !== 1) fail(path, `${orgs} Organization blocks`);

  const text = body.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
  for (const banned of ["Q2(R1) expectations", "ICH compliant", "ICH Compliant", "within 24 hours", "ICH-compliant", "Modules 1-5", "Module 1-5", "WHO PQ", "FDA approved", "GMP certified", "NABL accredited", "This is a template"]) {
    if (text.includes(banned)) fail(path, `banned claim text: "${banned}"`);
  }

  for (const m of body.matchAll(/<a [^>]*href="([^"]+)"/g)) {
    let href = decode(m[1]);
    if (href.startsWith(SITE)) href = href.slice(SITE.length) || "/";
    if (!href.startsWith("/") || href.startsWith("//")) continue;
    const clean = href.split("#")[0].split("?")[0] || "/";
    if (!linkTargets.has(clean)) linkTargets.set(clean, path);
    if (!seen.has(clean)) queue.push(clean);
  }
}

for (const legacy of ["/expertise", "/capabilities"]) {
  const r = await get(legacy);
  if (r.status !== 308) fail(legacy, `expected 308 redirect, got ${r.status}`);
}
const missing = await get("/this-page-does-not-exist");
if (missing.status !== 404) fail("/this-page-does-not-exist", `expected 404, got ${missing.status}`);

for (const u of sitemapUrls) {
  const p = new URL(u).pathname;
  const internalLinks = [...linkTargets.keys()].includes(p);
  if (!internalLinks && p !== "/") warn.push(`${p} has no internal links pointing to it`);
}

console.log(`Crawled ${seen.size} URLs, ${sitemapUrls.length} in sitemap.`);
for (const w of warn) console.log("WARN", w);
if (errors.length) {
  for (const e of errors) console.log("FAIL", e);
  process.exit(1);
}
console.log("All SEO checks passed.");
