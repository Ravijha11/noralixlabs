// Before-and-after pictures of the main pages, to prove that a cleanup changed nothing a visitor can see.
//   node scripts/redesign/visual-diff.mjs take <dir> [base url]     save full-page pictures at 390 and 1440 px
//   node scripts/redesign/visual-diff.mjs compare <dir a> <dir b>   count the pixels that differ, picture by picture
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { chromium } from "playwright-core";

const [, , mode, a, b] = process.argv;
const PAGES = ["/", "/services", "/services/stability-studies", "/dosage-forms", "/dosage-forms/tablets", "/dosage-forms/injectables", "/quality", "/about", "/blog", "/blog/ich-q1a-stability-studies-guide", "/rfq", "/rfq/sent", "/contact", "/how-we-work", "/sample-documents", "/privacy", "/preview/system", "/this-page-does-not-exist"];
const browser = await chromium.launch({ channel: "chrome" });

if (mode === "take") {
  const base = b ?? "http://localhost:3100";
  mkdirSync(a, { recursive: true });
  for (const width of [390, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    for (const path of PAGES) {
      await page.goto(base + path, { waitUntil: "load" });
      // Scroll through the page so pictures that load late are there, then go back to the top.
      await page.evaluate(async () => {
        for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
        window.scrollTo(0, 0);
        await document.fonts.ready;
        await Promise.all([...document.images].map((img) => (img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; }))));
      });
      await page.waitForTimeout(500);
      const name = `${path === "/" ? "home" : path.slice(1).replace(/\//g, "_")}-${width}.png`;
      await page.screenshot({ path: join(a, name), fullPage: true, animations: "disabled" });
    }
    await context.close();
  }
  console.log(`saved ${PAGES.length * 2} pictures in ${a}`);
} else if (mode === "compare") {
  const page = await browser.newPage();
  let different = 0;
  for (const name of readdirSync(a).filter((n) => n.endsWith(".png")).sort()) {
    const one = readFileSync(join(a, name));
    let two;
    try { two = readFileSync(join(b, name)); } catch { console.log(`MISSING  ${name}`); different++; continue; }
    if (one.equals(two)) { console.log(`SAME     ${name}`); continue; }
    const result = await page.evaluate(async ([x, y]) => {
      const load = async (data) => createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
      const [p, q] = await Promise.all([load(x), load(y)]);
      if (p.width !== q.width || p.height !== q.height) return { size: `${p.width}x${p.height} -> ${q.width}x${q.height}` };
      let count = 0, top = -1, bottom = -1;
      const BAND = 2000;
      for (let y0 = 0; y0 < p.height; y0 += BAND) {
        const h = Math.min(BAND, p.height - y0);
        const data = [p, q].map((img) => { const c = new OffscreenCanvas(p.width, h); const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, -y0); return g.getImageData(0, 0, p.width, h).data; });
        for (let i = 0; i < data[0].length; i += 4) {
          if (Math.abs(data[0][i] - data[1][i]) + Math.abs(data[0][i + 1] - data[1][i + 1]) + Math.abs(data[0][i + 2] - data[1][i + 2]) > 6) {
            count++;
            const row = y0 + Math.floor(i / 4 / p.width);
            if (top < 0) top = row;
            bottom = row;
          }
        }
      }
      return { count, top, bottom, total: p.width * p.height };
    }, [one.toString("base64"), two.toString("base64")]);
    if (result.size) { console.log(`SIZE     ${name}  ${result.size}`); different++; }
    else if (result.count === 0) console.log(`SAME     ${name}  (bytes differ, pixels equal)`);
    else { console.log(`DIFFERS  ${name}  ${result.count} of ${result.total} pixels, rows ${result.top} to ${result.bottom}`); different++; }
  }
  console.log(`\n${different} pictures differ`);
  writeFileSync(resolve(b, "compare.txt"), `${different} pictures differ\n`);
  await browser.close();
  process.exit(different ? 1 : 0);
} else {
  console.log("usage: visual-diff.mjs take <dir> [base] | compare <dir a> <dir b>");
}
await browser.close();
