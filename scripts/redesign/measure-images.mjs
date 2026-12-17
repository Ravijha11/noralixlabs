// When do the logo and the pictures arrive? A lab measurement of one page on a slowed phone.
//   node scripts/redesign/measure-images.mjs [url] [runs]
// Phone profile: 390x844, DPR 3, CPU slowed 4x, network 1.6 Mbps down / 750 kbps up / 150 ms RTT (the profile of measure-pages.mjs).
// Reports, per run: first paint of content (FCP), largest paint (LCP), when the logo and each picture finished arriving, and what a second visit costs.
import { chromium } from "playwright-core";

const url = process.argv[2] ?? "http://localhost:3300/";
const runs = Number(process.argv[3] ?? 3);
const browser = await chromium.launch({ channel: "chrome" });
const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

async function visit(context) {
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.addInitScript(() => {
    window.__lcp = 0;
    new PerformanceObserver((list) => { for (const entry of list.getEntries()) window.__lcp = entry.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
  });
  await page.goto(url, { waitUntil: "load" });
  await page.waitForTimeout(1500);
  const result = await page.evaluate(() => {
    const logo = document.querySelector(".d-header-logo img, .d-header-logo [role=img]");
    const logoSrc = logo?.currentSrc ?? "";
    const images = performance.getEntriesByType("resource").filter((entry) => /\.(avif|webp|png|jpg)|_next\/image/.test(entry.name));
    const short = (name) => name.replace(location.origin, "").slice(0, 60);
    return {
      fcp: Math.round(performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0),
      lcp: Math.round(window.__lcp),
      logoInline: logoSrc.startsWith("data:") || (logo && !logoSrc),
      logo: Math.round(images.find((entry) => entry.name === logoSrc)?.responseEnd ?? 0),
      images: images.map((entry) => ({ name: short(entry.name), end: Math.round(entry.responseEnd), bytes: entry.transferSize })),
      requests: performance.getEntriesByType("resource").length,
      bytes: performance.getEntriesByType("resource").reduce((sum, entry) => sum + entry.transferSize, 0) + (performance.getEntriesByType("navigation")[0]?.transferSize ?? 0),
    };
  });
  await page.close();
  return result;
}

const first = [];
const second = [];
for (let run = 0; run < runs; run += 1) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  first.push(await visit(context));
  second.push(await visit(context)); // same browser profile: what a returning visitor or the next page pays
  await context.close();
}
await browser.close();

const line = (label, list) =>
  `${label}: first content ${median(list.map((r) => r.fcp))} ms | largest picture ${median(list.map((r) => r.lcp))} ms | logo ${list[0].logoInline ? "inside the page (no request)" : `arrived ${median(list.map((r) => r.logo))} ms`} | ${median(list.map((r) => r.requests))} requests, ${Math.round(median(list.map((r) => r.bytes)) / 1024)} KB`;
console.log(url);
console.log(line("First visit ", first));
console.log(`  each run, first content: ${first.map((r) => r.fcp).join(", ")} ms | hero picture: ${first.map((r) => r.images[1]?.end ?? 0).join(", ")} ms`);
console.log(line("Second visit", second));
console.log("Pictures on the first visit (when each finished arriving):");
for (const image of first[0].images) console.log(`  ${String(image.end).padStart(5)} ms  ${String(Math.round(image.bytes / 1024)).padStart(3)} KB  ${image.name}`);
console.log("Picture requests on the second visit:", second[0].images.length, second[0].images.map((image) => `${image.name} ${image.bytes}B`).join(" | ").slice(0, 400));
