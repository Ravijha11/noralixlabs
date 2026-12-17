// Screenshot helper: node scripts/redesign/shot.mjs <url> <out.png> [width] [height] [--selector=#id] [--full] [--alpha] [--dpr=2] [--click=text] [--wait=ms] [--scroll]
import { chromium } from "playwright-core";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const [url, out, w = "1440", h = "900", ...flags] = process.argv.slice(2);
const flag = (name) => {
  const f = flags.find((x) => x.startsWith(`--${name}=`));
  return f ? f.slice(name.length + 3) : undefined;
};
const has = (name) => flags.some((f) => f === `--${name}`);

await mkdir(path.dirname(out), { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"],
});
const context = await browser.newContext({
  viewport: { width: Number(w), height: Number(h) },
  deviceScaleFactor: Number(flag("dpr") ?? 1),
  reducedMotion: has("motion") ? "no-preference" : "reduce",
});
const page = await context.newPage();
const errors = [];
page.on("console", (m) => {
  if (m.type() === "error" || m.type() === "warning") errors.push(`${m.type()}: ${m.text().slice(0, 300)}`);
});
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message.slice(0, 300)}`));
await page.goto(url, { waitUntil: has("idle") ? "networkidle" : "load" });
if (flag("ready")) await page.waitForSelector(flag("ready"), { timeout: 30000 }).catch(() => errors.push("ready selector timed out"));
const click = flag("click");
if (click) {
  for (const label of click.split("|")) await page.getByRole("button", { name: label.replace(/_/g, " "), exact: true }).first().click();
}
// Lazy images only load near the viewport. --scroll walks the page first so a full-page shot shows them.
if (has("scroll")) {
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += Number(h) * 0.8) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(150);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  const pending = await page.evaluate(() => [...document.images].filter((img) => !(img.complete && img.naturalWidth > 0)).map((img) => img.currentSrc || img.src));
  if (pending.length) console.log("images not loaded: " + pending.join(", "));
}
await page.waitForTimeout(Number(flag("wait") ?? 600));
const selector = flag("selector");
const target = selector ? page.locator(selector).first() : page;
await target.screenshot({ path: out, ...(selector ? {} : { fullPage: has("full") }), omitBackground: has("alpha") });
const attr = flag("attr");
if (attr && selector) for (const a of attr.split(",")) console.log(`${a}=${await page.locator(selector).first().getAttribute(a)}`);
for (const e of errors.slice(0, 12)) console.log(e);
console.log(`saved ${out}`);
await browser.close();
