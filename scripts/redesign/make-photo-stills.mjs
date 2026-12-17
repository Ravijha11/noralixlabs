// Turns the design team's images into web sizes (AVIF and WebP) in public/redesign.
// Usage: node scripts/redesign/make-photo-stills.mjs [source folder]
// Sources are named noralix-<code>.* (h1-closed, h1-open, t1, t2, w1, w1-phone, and <form>-closed / <form>-open
// for capsule, injectable, semi-solid, liquid-oral, dry-powder). Missing files are skipped.
// Also writes src/components/medicine/photos.ts: the forms that have both pictures.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const dir = process.argv[2] ?? (fs.existsSync("design-assets") ? "design-assets" : "design-assests");
const out = "public/redesign";

// Checked by eye on 17 December 2026: the two files named "liquid-oral" show a sachet with powder, not a bottle.
// They are used for the dry powder form. The liquid oral form has no pictures until a bottle pair arrives;
// when it does, name it "liquid-oral", rename the sachet pair to "dry-powder", and empty this list.
const SOURCE_NAME = { "dry-powder": "liquid-oral", "liquid-oral": "liquid-oral-bottle" };

// crop: a region of the source, as fractions of its width and height.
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
];

const files = fs.readdirSync(dir);
const found = {};
for (const job of JOBS) {
  const file = files.find((name) => name.startsWith(`noralix-${job.code}.`));
  if (!file) {
    console.log(`${job.code}: no file, skipped`);
    continue;
  }
  if (job.form) found[job.form] = (found[job.form] ?? 0) + 1;
  const source = path.join(dir, file);
  const meta = await sharp(source).metadata();
  const region = job.crop
    ? { left: 0, top: Math.round(meta.height * job.crop.top), width: meta.width, height: Math.round(meta.height * job.crop.height) }
    : null;
  for (const width of job.widths) {
    const base = (region ? sharp(source).extract(region) : sharp(source)).resize({ width, withoutEnlargement: true });
    const avif = await base.clone().avif({ quality: 55, effort: 6 }).toFile(`${out}/${job.name}-${width}.avif`);
    const webp = await base.clone().webp({ quality: 78 }).toFile(`${out}/${job.name}-${width}.webp`);
    console.log(`${job.name}-${width}: ${avif.width} x ${avif.height}, avif ${(avif.size / 1024).toFixed(1)} KB, webp ${(webp.size / 1024).toFixed(1)} KB`);
  }
}

const ORDER = ["tablet", "capsule", "injectable", "semi-solid", "liquid-oral", "dry-powder"];
const ready = ORDER.filter((form) => found[form] === 2);
fs.writeFileSync(
  "src/components/medicine/photos.ts",
  `// Written by scripts/redesign/make-photo-stills.mjs. Do not edit by hand.\n// The dosage forms that have both a closed and an opened picture in public/redesign.\nexport const PHOTO_FORMS = ${JSON.stringify(ready)} as const;\n`,
);
console.log(`forms with both pictures: ${ready.join(", ") || "none"}`);
for (const form of ORDER) if (found[form] === 1) console.log(`${form}: only one of the two pictures was found`);
