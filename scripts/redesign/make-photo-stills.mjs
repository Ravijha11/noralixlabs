// Turns the design team's images into web sizes (AVIF and WebP) in public/redesign.
// Usage: node scripts/redesign/make-photo-stills.mjs [source folder] [--only=text]
// Sources are named noralix-<code>.* (h1-closed, h1-open, t1, t2, w1, w1-phone, and <form>-closed / <form>-open
// for capsule, injectable, semi-solid, liquid-oral, dry-powder). Missing files are skipped.
// Phone pictures (4:5) are named noralix-<form>-closed-phone / -open-phone, for all six forms.
// Service pictures (4:3) are named noralix-service-<formulation|analytical|stability|dossier|transfer>.
// --only=text makes only the pictures whose new name contains that text; the list of forms is always rewritten.
// Also writes src/components/medicine/photos.ts: the forms that have both pictures, wide and for phones.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const args = process.argv.slice(2);
const only = args.find((arg) => arg.startsWith("--only="))?.slice(7);
const dir = args.find((arg) => !arg.startsWith("--")) ?? (fs.existsSync("design-assets") ? "design-assets" : "design-assests");
const out = "public/redesign";

// Checked by eye on 17 December 2026: the two files named "liquid-oral" show a sachet with powder, not a bottle.
// They are used for the dry powder form. The bottle pair for the liquid oral form is named "liquid-oral-bottle".
const SOURCE_NAME = { "dry-powder": "liquid-oral", "liquid-oral": "liquid-oral-bottle" };
// The phone pictures carry the right names, apart from the bottle.
const PHONE_SOURCE_NAME = { "liquid-oral": "liquid-oral-bottle" };
// Three phone pictures are cropped first, so that closed and opened show the object at the same size.
// Pixels of the 1408 x 1760 source, set by the owner on 17 December 2026. The source files are not changed.
const PHONE_REGION = {
  "injectable-open": { left: 290, top: 260, width: 1083, height: 1354 },
  "dry-powder-open": { left: 210, top: 193, width: 1010, height: 1262 },
  "liquid-oral-closed": { left: 102, top: 200, width: 1203, height: 1504 },
};
// No picture a phone loads may be heavier than this.
const PHONE_LIMIT_KB = 60;
const FORMS = ["tablet", "capsule", "injectable", "semi-solid", "liquid-oral", "dry-powder"];
// One picture for the top of each service page. Phones load it too, so it has the phone weight limit.
const SERVICES = ["formulation", "analytical", "stability", "dossier", "transfer"];
// The three dishes sit in the lower half of the formulation picture. This 4:3 region of the 1792 x 1344 source
// puts them in the middle, so the wide crops on tablets and phones do not cut them.
const SERVICE_REGION = { formulation: { left: 179, top: 269, width: 1434, height: 1075 } };

// crop: a region of the source, as fractions of its width and height. region: the same in pixels.
const JOBS = [
  // 1200 is for phones with dense screens: they need about 1100 pixels and would otherwise take the 1600 file.
  { code: "h1-closed", name: "photo-tablet-closed", widths: [800, 1200, 1600], form: "tablet" },
  { code: "h1-open", name: "photo-tablet-open", widths: [800, 1200, 1600], form: "tablet" },
  ...["capsule", "injectable", "semi-solid", "liquid-oral", "dry-powder"].flatMap((form) =>
    ["closed", "open"].map((state) => ({ code: `${SOURCE_NAME[form] ?? form}-${state}`, name: `photo-${form}-${state}`, widths: [800, 1200, 1600], form })),
  ),
  { code: "t1", name: "photo-t1", widths: [800, 1600] },
  { code: "t2", name: "photo-t2", widths: [800, 1600] },
  // The wide panel is 20:9. The supplied file is 4:3, so a band around the row of objects is used.
  { code: "w1", name: "photo-w1", widths: [900, 1792], crop: { top: 0.235, height: 0.6 } },
  { code: "w1-phone", name: "photo-w1-phone", widths: [800, 1200] },
  ...SERVICES.map((service) => ({ code: `service-${service}`, name: `photo-service-${service}`, widths: [800, 1200], region: SERVICE_REGION[service], limitKb: PHONE_LIMIT_KB })),
  ...FORMS.flatMap((form) =>
    ["closed", "open"].map((state) => ({
      code: `${PHONE_SOURCE_NAME[form] ?? form}-${state}-phone`,
      name: `photo-${form}-${state}-phone`,
      widths: [800, 1200],
      phoneForm: form,
      region: PHONE_REGION[`${form}-${state}`],
      limitKb: PHONE_LIMIT_KB,
    })),
  ),
];

const files = fs.readdirSync(dir);
const found = {};
const foundPhone = {};
for (const job of JOBS) {
  const file = files.find((name) => name.startsWith(`noralix-${job.code}.`));
  if (!file) {
    console.log(`${job.code}: no file, skipped`);
    continue;
  }
  if (job.form) found[job.form] = (found[job.form] ?? 0) + 1;
  if (job.phoneForm) foundPhone[job.phoneForm] = (foundPhone[job.phoneForm] ?? 0) + 1;
  if (only && !job.name.includes(only)) continue;
  const source = path.join(dir, file);
  const meta = await sharp(source).metadata();
  const region =
    job.region ??
    (job.crop ? { left: 0, top: Math.round(meta.height * job.crop.top), width: meta.width, height: Math.round(meta.height * job.crop.height) } : null);
  for (const width of job.widths) {
    const base = (region ? sharp(source).extract(region) : sharp(source)).resize({ width, withoutEnlargement: true });
    // With a weight limit, the quality steps down until both files are under it.
    let avif;
    let webp;
    for (const step of [0, 7, 14, 21, 28]) {
      avif = await base.clone().avif({ quality: 55 - step, effort: 6 }).toFile(`${out}/${job.name}-${width}.avif`);
      webp = await base.clone().webp({ quality: 78 - step }).toFile(`${out}/${job.name}-${width}.webp`);
      if (!job.limitKb || Math.max(avif.size, webp.size) <= job.limitKb * 1024) break;
    }
    const over = job.limitKb && Math.max(avif.size, webp.size) > job.limitKb * 1024 ? `  OVER ${job.limitKb} KB` : "";
    console.log(`${job.name}-${width}: ${avif.width} x ${avif.height}, avif ${(avif.size / 1024).toFixed(1)} KB, webp ${(webp.size / 1024).toFixed(1)} KB${over}`);
  }
}

const ORDER = FORMS;
const ready = ORDER.filter((form) => found[form] === 2);
// A phone pair is used only for a form that also has its wide pair.
const readyPhone = ready.filter((form) => foundPhone[form] === 2);
fs.writeFileSync(
  "src/components/medicine/photos.ts",
  `// Written by scripts/redesign/make-photo-stills.mjs. Do not edit by hand.\n// The dosage forms that have both a closed and an opened picture in public/redesign.\nexport const PHOTO_FORMS = ${JSON.stringify(ready)} as const;\n// The forms that also have the pair made for phones (4:5), shown below 768 px.\nexport const PHONE_PHOTO_FORMS = ${JSON.stringify(readyPhone)} as const;\n`,
);
console.log(`forms with both pictures: ${ready.join(", ") || "none"}`);
console.log(`forms with both phone pictures: ${readyPhone.join(", ") || "none"}`);
for (const form of ORDER) if (found[form] === 1) console.log(`${form}: only one of the two pictures was found`);
for (const form of ORDER) if (foundPhone[form] === 1) console.log(`${form}: only one of the two phone pictures was found`);
