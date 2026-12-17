// Can every search engine and AI assistant read the site?
//
//   node scripts/check-crawlers.mjs [baseUrl]        default: https://www.noralixlabs.com
//
// For each crawler below it requests the homepage, one service page, one guide, robots.txt,
// sitemap.xml and llms.txt with that crawler's user-agent string, and it reads robots.txt the
// way that crawler would. It fails when a page is not 200, when the title, the H1 or the main
// text is missing from the raw HTML, when a challenge page comes back, or when robots.txt or a
// robots header keeps a crawler away from a page.
//
// What this cannot prove: a firewall can also check the sender's IP address. These requests come
// from this computer, so a rule that trusts only the real crawler's addresses is not exercised,
// and a rule that challenges a copied user-agent string can fail here while the real crawler
// passes. A failure here is a reason to look at the firewall, not proof of a block.
//
// No dependencies. Node 18 or later.

const base = (process.argv[2] ?? "https://www.noralixlabs.com").replace(/\/$/, "");
const CHROME = "131.0.0.0"; // stands in for W.X.Y.Z in the documented strings

// User-agent strings as printed in each company's documentation, read on 17 December 2026.
const DOCS = {
  google: "https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers",
  bing: "https://www.bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0",
  duckduckbot: "https://duckduckgo.com/duckduckgo-help-pages/results/duckduckbot",
  duckassist: "https://duckduckgo.com/duckduckgo-help-pages/results/duckassistbot",
  apple: "https://support.apple.com/en-us/119829",
  openai: "https://developers.openai.com/api/docs/bots",
  perplexity: "https://docs.perplexity.ai/guides/bots",
  anthropic: "https://support.claude.com/en/articles/8896518",
};

const CRAWLERS = [
  {
    name: "Googlebot (phone)",
    token: "Googlebot",
    serves: "Google Search, AI Overviews, AI Mode",
    ua: `Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROME} Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)`,
    doc: DOCS.google,
  },
  {
    name: "Googlebot (desktop)",
    token: "Googlebot",
    serves: "Google Search",
    ua: `Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Googlebot/2.1; +http://www.google.com/bot.html) Chrome/${CHROME} Safari/537.36`,
    doc: DOCS.google,
  },
  // Google-Extended has no user-agent string of its own: it is only a robots.txt token.
  { name: "Google-Extended", token: "Google-Extended", serves: "Gemini (robots.txt token only)", ua: null, doc: DOCS.google },
  {
    name: "Bingbot (desktop)",
    token: "bingbot",
    serves: "Bing, Copilot, DuckDuckGo, Yahoo",
    ua: `Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/${CHROME} Safari/537.36`,
    doc: DOCS.bing,
  },
  {
    name: "Bingbot (phone)",
    token: "bingbot",
    serves: "Bing, Copilot",
    ua: `Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROME} Mobile Safari/537.36  (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)`,
    doc: DOCS.bing,
  },
  { name: "DuckDuckBot", token: "DuckDuckBot", serves: "DuckDuckGo", ua: "DuckDuckBot/1.1; (+http://duckduckgo.com/duckduckbot.html)", doc: DOCS.duckduckbot },
  { name: "DuckAssistBot", token: "DuckAssistBot", serves: "DuckDuckGo AI answers", ua: "DuckAssistBot/1.2; (+http://duckduckgo.com/duckassistbot.html)", doc: DOCS.duckassist },
  {
    name: "Applebot",
    token: "Applebot",
    // Apple: when robots.txt names Googlebot but not Applebot, Applebot follows the Googlebot rules.
    fallbackToken: "Googlebot",
    serves: "Safari suggestions, Siri, Spotlight",
    ua: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15 (Applebot/0.1; +http://www.apple.com/go/applebot)",
    doc: DOCS.apple,
  },
  {
    name: "OAI-SearchBot",
    token: "OAI-SearchBot",
    serves: "ChatGPT search",
    ua: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36; compatible; OAI-SearchBot/1.4; +https://openai.com/searchbot",
    doc: DOCS.openai,
  },
  {
    name: "ChatGPT-User",
    token: "ChatGPT-User",
    serves: "ChatGPT, when a person asks it to open a page",
    ua: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot",
    doc: DOCS.openai,
    userStarted: true,
  },
  { name: "PerplexityBot", token: "PerplexityBot", serves: "Perplexity search", ua: "Mozilla/5.0 (compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)", doc: DOCS.perplexity },
  {
    name: "Perplexity-User",
    token: "Perplexity-User",
    serves: "Perplexity, when a person asks it to open a page",
    ua: "Mozilla/5.0 (compatible; Perplexity-User/1.0; +https://perplexity.ai/perplexity-user)",
    doc: DOCS.perplexity,
    userStarted: true,
  },
  // Anthropic's page prints the three robots.txt tokens and no full user-agent string.
  // These strings carry the documented token in the form the crawlers are seen to send.
  {
    name: "ClaudeBot",
    token: "ClaudeBot",
    serves: "Claude (training crawler)",
    ua: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)",
    doc: DOCS.anthropic,
    undocumentedString: true,
  },
  {
    name: "Claude-SearchBot",
    token: "Claude-SearchBot",
    serves: "Claude search",
    ua: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Claude-SearchBot/1.0; +searchbot@anthropic.com)",
    doc: DOCS.anthropic,
    undocumentedString: true,
  },
  {
    name: "Claude-User",
    token: "Claude-User",
    serves: "Claude, when a person asks it to open a page",
    ua: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Claude-User/1.0; +Claude-User@anthropic.com)",
    doc: DOCS.anthropic,
    userStarted: true,
    undocumentedString: true,
  },
];

const PAGES = ["/", "/services/stability-studies", "/blog/ich-q1a-stability-studies-guide"];
const FILES = ["/robots.txt", "/sitemap.xml", "/llms.txt"];
const BROWSER = `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROME} Safari/537.36`;

// Words that only appear on a page a firewall puts in front of the site.
const CHALLENGE = [
  /Vercel Security Checkpoint/i,
  /We're verifying your browser/i,
  /Just a moment\.\.\./i,
  /Attention Required/i,
  /cf-chl-|challenge-platform/i,
  /Enable JavaScript and cookies to continue/i,
  /captcha/i,
];

let failures = 0;
const problems = [];
const fail = (who, what) => {
  failures += 1;
  problems.push(`${who}: ${what}`);
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function get(path, ua) {
  const started = Date.now();
  try {
    const response = await fetch(base + path, {
      headers: { "user-agent": ua, accept: "text/html,application/xhtml+xml,application/xml;q=0.9,text/plain;q=0.8,*/*;q=0.5" },
      redirect: "follow",
      signal: AbortSignal.timeout(30000),
    });
    const body = await response.text();
    return { status: response.status, body, headers: response.headers, url: response.url, ms: Date.now() - started };
  } catch (error) {
    return { status: 0, body: "", headers: new Headers(), url: base + path, ms: Date.now() - started, error: String(error.cause?.code ?? error.message) };
  }
}

const decode = (text) =>
  text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&nbsp;/g, " ");

// What a crawler that runs no JavaScript gets from the HTML.
function readPage(html) {
  const title = decode((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").trim());
  const h1 = decode((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
  const main = html.match(/<main[\s\S]*?<\/main>/i)?.[0] ?? "";
  const text = decode(
    main
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
  const metaRobots = html.match(/<meta[^>]+name=["']robots["'][^>]*>/i)?.[0] ?? "";
  const canonical = html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)?.[1] ?? "";
  return { title, h1, words: text ? text.split(" ").length : 0, metaRobots, canonical };
}

const challenged = (result) =>
  result.headers.get("x-vercel-mitigated") || result.headers.get("cf-mitigated") || (result.body.length < 20000 && CHALLENGE.find((mark) => mark.test(result.body))?.source) || "";

// robots.txt, read as RFC 9309 says: the group that names the crawler, or else the * group;
// inside the group the longest matching rule decides, and Allow wins a tie.
function parseRobots(text) {
  const groups = [];
  let current = null;
  let lastWasAgent = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    const match = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!match) continue;
    const key = match[1].toLowerCase();
    const value = match[2].trim();
    if (key === "user-agent") {
      if (!lastWasAgent) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
    } else if ((key === "allow" || key === "disallow") && current) {
      if (value) current.rules.push({ allow: key === "allow", path: value });
      lastWasAgent = false;
    } else {
      lastWasAgent = false;
    }
  }
  return groups;
}

function groupFor(groups, token, fallbackToken) {
  const named = (name) => groups.filter((group) => group.agents.includes(name.toLowerCase()));
  let chosen = named(token);
  let by = token;
  if (!chosen.length && fallbackToken) {
    chosen = named(fallbackToken);
    by = `${fallbackToken} (followed by ${token})`;
  }
  if (!chosen.length) {
    chosen = named("*");
    by = "*";
  }
  return { rules: chosen.flatMap((group) => group.rules), by, found: chosen.length > 0 };
}

function ruleMatches(rulePath, path) {
  const anchored = rulePath.endsWith("$");
  const pattern = (anchored ? rulePath.slice(0, -1) : rulePath)
    .split("*")
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
    .join(".*");
  return new RegExp(`^${pattern}${anchored ? "$" : ""}`).test(path);
}

function allowed(rules, path) {
  let best = null;
  for (const rule of rules) {
    if (!ruleMatches(rule.path, path)) continue;
    if (!best || rule.path.length > best.path.length || (rule.path.length === best.path.length && rule.allow)) best = rule;
  }
  return best ? best.allow : true;
}

// ---- What a browser gets: the reference each crawler is compared with ----
console.log(`Crawler check for ${base}\n`);
const reference = {};
for (const path of PAGES) {
  const result = await get(path, BROWSER);
  const page = readPage(result.body);
  reference[path] = page;
  if (result.status !== 200 || !page.title || !page.h1 || page.words < 100) fail("Browser", `${path} gave status ${result.status}, title "${page.title}", ${page.words} words in <main>${result.error ? `, ${result.error}` : ""}`);
  console.log(`  reference ${path}  ${result.status}  "${page.title.slice(0, 60)}"  h1 "${page.h1.slice(0, 50)}"  ${page.words} words`);
  await sleep(120);
}

const robotsResult = await get("/robots.txt", BROWSER);
const groups = parseRobots(robotsResult.status === 200 ? robotsResult.body : "");
const namedGroups = groups.flatMap((group) => group.agents).filter((agent) => agent !== "*");
console.log(`  robots.txt  ${robotsResult.status}  groups: ${groups.map((group) => group.agents.join("+")).join(", ") || "none"}`);
if (robotsResult.status !== 200) fail("robots.txt", `status ${robotsResult.status}`);
if (!/^sitemap:\s*https?:\/\//im.test(robotsResult.body)) fail("robots.txt", "no Sitemap line");
if (namedGroups.length) console.log(`  note: robots.txt has named groups (${namedGroups.join(", ")}). A named group does not inherit the rules of the * group.`);
console.log("");

// ---- Each crawler ----
const rows = [];
for (const crawler of CRAWLERS) {
  const { rules, by } = groupFor(groups, crawler.token, crawler.fallbackToken);
  const blockedPages = [...PAGES, "/sitemap.xml", "/llms.txt"].filter((path) => !allowed(rules, path));
  const apiAllowed = allowed(rules, "/api/contact");
  for (const path of blockedPages) fail(crawler.name, `robots.txt (group ${by}) disallows ${path}`);

  let fetched = "robots.txt token only";
  const notes = [];
  if (crawler.ua) {
    let ok = 0;
    let total = 0;
    for (const path of [...PAGES, ...FILES]) {
      total += 1;
      const result = await get(path, crawler.ua);
      await sleep(150);
      const mark = challenged(result);
      if (result.status !== 200) {
        fail(crawler.name, `${path} answered ${result.status || result.error}${mark ? ` (challenge or firewall: ${mark})` : ""}`);
        continue;
      }
      if (mark) {
        fail(crawler.name, `${path} returned a challenge page (${mark})`);
        continue;
      }
      const header = result.headers.get("x-robots-tag") ?? "";
      if (/noindex|none/i.test(header)) {
        fail(crawler.name, `${path} is sent with X-Robots-Tag: ${header}`);
        continue;
      }
      if (PAGES.includes(path)) {
        const page = readPage(result.body);
        const want = reference[path];
        if (!page.title || page.title !== want.title) fail(crawler.name, `${path} title is "${page.title}", a browser gets "${want.title}"`);
        else if (!page.h1 || page.h1 !== want.h1) fail(crawler.name, `${path} H1 is "${page.h1}", a browser gets "${want.h1}"`);
        else if (page.words < want.words * 0.9) fail(crawler.name, `${path} has ${page.words} words in the raw HTML, a browser gets ${want.words}`);
        else if (/noindex|none/i.test(page.metaRobots)) fail(crawler.name, `${path} has ${page.metaRobots}`);
        else ok += 1;
      } else if (path === "/robots.txt") {
        if (!/user-agent\s*:/i.test(result.body)) fail(crawler.name, "robots.txt has no User-agent line");
        else ok += 1;
      } else if (path === "/sitemap.xml") {
        const count = (result.body.match(/<loc>/g) ?? []).length;
        if (!/<urlset/i.test(result.body) || count < 10) fail(crawler.name, `sitemap.xml lists ${count} addresses`);
        else ok += 1;
      } else if (path === "/llms.txt") {
        if (!result.body.trimStart().startsWith("# ") || /<html/i.test(result.body)) fail(crawler.name, "llms.txt is not the text file");
        else ok += 1;
      }
    }
    fetched = `${ok} of ${total} read`;
    if (crawler.userStarted) notes.push("opens a page for a person; may not follow robots.txt");
    if (crawler.undocumentedString) notes.push("its company documents the token only");
  }
  rows.push({ name: crawler.name, fetched, robots: blockedPages.length ? `BLOCKED ${blockedPages.join(" ")}` : `pages allowed (group ${by})`, api: apiAllowed ? "/api/ open" : "/api/ closed", notes: notes.join("; ") });
}

const pad = (text, width) => String(text).padEnd(width);
console.log(`${pad("Crawler", 22)}${pad("Requests", 24)}${pad("robots.txt", 30)}${pad("Form endpoints", 16)}Note`);
for (const row of rows) console.log(`${pad(row.name, 22)}${pad(row.fetched, 24)}${pad(row.robots, 30)}${pad(row.api, 16)}${row.notes}`);

const openApi = rows.filter((row) => row.api === "/api/ open").map((row) => row.name);
if (openApi.length) console.log(`\nnote: /api/ is not disallowed for ${openApi.join(", ")}. A named group in robots.txt needs its own Disallow: /api/ line.`);

if (failures) {
  console.log(`\n${failures} problem${failures === 1 ? "" : "s"}:`);
  for (const line of problems) console.log(`  FAIL  ${line}`);
  console.log(`
Where to look when a crawler is turned away (Vercel dashboard, this project, Firewall):
  1. Firewall > Rules > Bot Management > "AI Bots": AI Crawlers and AI Assistants should be Allow or Log, not Deny.
  2. Firewall > Rules > Bot Management > "Bot Protection": Challenge puts a JavaScript challenge in front of
     non-browser clients. Verified crawlers are exempt, a copied user-agent from this computer is not,
     so with Challenge on this script can fail while the real crawler passes. Log shows who is matched.
  3. Firewall > "Attack Challenge Mode": must be off in normal operation; it challenges every visitor.
  4. Firewall > Rules: any custom rule or IP block that matches on user agent, country or path.
  Firewall > Traffic shows each request with the rule that stopped it.`);
  process.exit(1);
}
console.log(`\nAll ${rows.length} crawlers can read ${base}. This shows the user-agent strings are not turned away; it does not test rules that check the sender's IP address.`);
