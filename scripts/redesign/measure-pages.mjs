// Lab speed measurements for the real pages (Phase 3). Run against a production build, on mains power:
//   node scripts/redesign/measure-pages.mjs [baseUrl] [out.json]
// Phone profile: 390x844, DPR 2, CPU slowed 4x, network 1.6 Mbps down / 750 kbps up / 150 ms RTT. Three runs per page; the median LCP is reported.
import { writeFileSync } from "node:fs";
import { chromium } from "playwright-core";

const base = process.argv[2] ?? "http://localhost:3100";
const out = process.argv[3] ?? "docs/redesign/gate-3/measurements.json";
const RUNS = Number(process.env.MEASURE_RUNS ?? 3);

const OBSERVE = `
  window.__m = { lcp: 0, lcpEl: "", cls: 0, events: [] };
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      window.__m.lcp = e.startTime;
      window.__m.lcpEl = e.element ? e.element.tagName + (e.element.className ? "." + String(e.element.className).split(" ")[0] : "") : "";
    }
  }).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value;
  }).observe({ type: "layout-shift", buffered: true });
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) if (e.interactionId) window.__m.events.push({ name: e.name, duration: e.duration, on: e.target ? (e.target.id || e.target.name || (e.target.getAttribute && e.target.getAttribute("aria-label")) || (e.target.textContent || "").trim().slice(0, 24) || e.target.tagName) : "", delay: Math.round(e.processingStart - e.startTime), work: Math.round(e.processingEnd - e.processingStart) });
  }).observe({ type: "event", durationThreshold: 16, buffered: true });
`;

const tapButton = async (page, name) => {
  await page.getByRole("button", { name, exact: true }).first().tap();
  await page.waitForTimeout(900);
};
const menu = async (page) => {
  await page.locator(".d-header-menu").tap();
  await page.waitForTimeout(700);
  await page.locator("dialog.d-menu summary", { hasText: "Services" }).tap();
  await page.waitForTimeout(500);
  await page.locator("dialog.d-menu").getByRole("button", { name: "Close" }).tap();
  await page.waitForTimeout(500);
};
const tablet = async (page) => {
  await tapButton(page, "Open the tablet");
  for (const name of ["Active ingredient", "Filler", "Film coating"]) await tapButton(page, name);
  await tapButton(page, "Close the tablet");
};

const PAGES = [
  {
    path: "/",
    act: async (page) => {
      await tablet(page);
      await page.locator(".d-stages-pick label", { hasText: "Stability studies" }).tap();
      await page.waitForTimeout(600);
      await page.locator(".d-stages-pick label", { hasText: "Dossier" }).tap();
      await page.waitForTimeout(600);
      await menu(page);
    },
  },
  { path: "/dosage-forms/tablets", act: async (page) => { await tablet(page); await menu(page); } },
  { path: "/services/stability-studies", act: menu },
  {
    path: "/rfq",
    act: async (page) => {
      // The three steps of the quote form (Phase 4): choose, continue, type, continue, type.
      const pick = (name, value) => page.locator(`#rfq-form label:has(input[name="${name}"][value="${value}"])`).tap();
      const next = () => page.locator('#rfq-form .d-quote-step:not([data-off]) button:has-text("Continue")').tap();
      await pick("dosage_form", "tablets");
      await pick("project_stage", "stability");
      await pick("markets", "india");
      await next();
      await page.waitForTimeout(300);
      await pick("services", "stability");
      await page.locator("#rfq-requirements").tap();
      await page.keyboard.type("Typing check for the speed test", { delay: 60 });
      await next();
      await page.waitForTimeout(300);
      await page.locator("#rfq-name").tap();
      await page.keyboard.type("Speed test", { delay: 60 });
      await page.evaluate(() => localStorage.removeItem("noralix:quote-draft:v1"));
      await menu(page);
    },
  },
  { path: "/blog/ich-q1a-stability-studies-guide", act: async (page) => { await page.locator(".d-contents-fold summary").tap(); await page.locator(".d-contents-fold a").nth(2).tap(); await page.waitForTimeout(600); await menu(page); } },
];

async function run(browser, { path, act }, interact) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    userAgent: "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36",
  });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Page.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const requests = new Map();
  let loadAt = Infinity;
  cdp.on("Network.requestWillBeSent", (e) => requests.set(e.requestId, { url: e.request.url, type: e.type, at: e.timestamp, bytes: 0 }));
  cdp.on("Network.loadingFinished", (e) => { const r = requests.get(e.requestId); if (r) r.bytes = e.encodedDataLength; });
  cdp.on("Page.loadEventFired", (e) => { if (loadAt === Infinity) loadAt = e.timestamp; });
  await page.addInitScript(OBSERVE);
  await page.goto(base + path, { waitUntil: "load" });
  await page.waitForTimeout(2500);
  const before = await page.evaluate(() => ({ lcp: window.__m.lcp, lcpEl: window.__m.lcpEl, cls: window.__m.cls }));
  let worst = null;
  let count = 0;
  let slowest = [];
  let worstPageWork = null;
  let worstClick = null;
  let clsTotal = before.cls;
  let actError = "";
  if (interact) {
    try {
      await act(page);
    } catch (error) {
      actError = String(error.message).split("\n")[0].slice(0, 160);
    }
    await page.waitForTimeout(600);
    const after = await page.evaluate(() => ({ cls: window.__m.cls, events: window.__m.events }));
    worst = after.events.length ? Math.max(...after.events.map((e) => e.duration)) : null;
    count = after.events.length;
    slowest = [...after.events].sort((x, y) => y.duration - x.duration).slice(0, 3).map((e) => `${e.name} on ${e.on}: ${e.duration} ms (waited ${e.delay}, handler ${e.work})`);
    // The part of an action that the page itself controls: the wait before its code starts, plus its code.
    worstPageWork = after.events.length ? Math.max(...after.events.map((e) => e.delay + e.work)) : null;
    const clicks = after.events.filter((e) => !e.name.startsWith("key"));
    worstClick = clicks.length ? Math.max(...clicks.map((e) => e.duration)) : null;
    clsTotal = after.cls;
  }
  const scripts = [...requests.values()].filter((r) => r.type === "Script" && r.url.startsWith(base));
  const sum = (list) => list.reduce((n, r) => n + r.bytes, 0);
  await context.close();
  return { lcp: Math.round(before.lcp), lcpEl: before.lcpEl, cls: before.cls, clsTotal, worst, worstPageWork, worstClick, count, slowest, actError, jsBefore: sum(scripts.filter((r) => r.at <= loadAt)), jsAfter: sum(scripts.filter((r) => r.at > loadAt)) };
}

const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"] });
const rows = [];
// ONLY=/rfq measures one page.
for (const entry of PAGES.filter((item) => !process.env.ONLY || item.path === process.env.ONLY)) {
  const runs = [];
  for (let i = 0; i < RUNS; i++) runs.push(await run(browser, entry, i === RUNS - 1));
  const lcps = runs.map((r) => r.lcp).sort((a, b) => a - b);
  const last = runs[RUNS - 1];
  const row = {
    path: entry.path,
    lcpMsRuns: runs.map((r) => r.lcp),
    lcpMsMedian: lcps[Math.floor(RUNS / 2)],
    lcpElement: last.lcpEl,
    clsBeforeInput: Number(Math.max(...runs.map((r) => r.cls)).toFixed(4)),
    clsWithInteractions: Number(last.clsTotal.toFixed(4)),
    worstInteractionMs: last.worst,
    worstClickOrTapMs: last.worstClick,
    worstPageWorkMs: last.worstPageWork,
    interactions: last.count,
    slowestInteractions: last.slowest,
    interactionError: last.actError,
    jsBeforeLoadBytes: last.jsBefore,
    jsAfterLoadBytes: last.jsAfter,
  };
  rows.push(row);
  console.log(JSON.stringify(row));
}
// Control: typing into an empty page with one field and no slow-phone setting. If this is slow, the computer is
// delaying frames (for example a remote desktop tool or a full disk), and the keyboard numbers above say nothing about the site.
let controlTypingWorstMs = null;
{
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto("data:text/html,<input id=a style='font-size:20px'>");
  await page.evaluate(() => {
    window.__k = [];
    new PerformanceObserver((list) => { for (const e of list.getEntries()) if (e.name === "keydown") window.__k.push(e.duration); }).observe({ type: "event", durationThreshold: 16 });
  });
  await page.locator("#a").focus();
  await page.keyboard.type("Typing check for the speed test and more", { delay: 60 });
  await page.waitForTimeout(600);
  const list = await page.evaluate(() => window.__k);
  controlTypingWorstMs = list.length ? Math.max(...list) : 0;
  await context.close();
  console.log(`control: typing into an empty page, worst keystroke ${controlTypingWorstMs} ms${controlTypingWorstMs > 100 ? " (this computer is delaying frames; keyboard numbers are not valid)" : ""}`);
}
await browser.close();
writeFileSync(out, JSON.stringify({ measuredAt: new Date().toISOString(), controlTypingWorstMs, profile: "390x844, DPR 2, CPU 4x slower, 1.6 Mbps down, 750 kbps up, 150 ms RTT", base, rows }, null, 2));
console.log(`saved ${out}`);
