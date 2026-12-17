// Makes the header logo for the website from public/logo.png, at the size it is shown (143 x 44) for 2x and 3x screens.
// Usage: node scripts/redesign/make-site-logo.mjs
// The files go to public/redesign with the photographs. Their addresses carry the folder's fingerprint
// (src/lib/photo-url.ts), so browsers may keep them for a year. The header no longer asks the image
// optimizer for the logo on each visit.
// AVIF for current browsers; a PNG for the few that cannot read AVIF (iPhones before iOS 16.4).
import sharp from "sharp";

const sized = (width, height) =>
  sharp("public/logo.png").resize({ width, height, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } });
const report = (name, info) => console.log(`${name}: ${info.width} x ${info.height}, ${(info.size / 1024).toFixed(1)} KB`);

for (const [width, height] of [[286, 88], [429, 132]]) {
  report(`logo-${width}.avif`, await sized(width, height).avif({ quality: 55, effort: 8 }).toFile(`public/redesign/logo-${width}.avif`));
}
report("logo-286.png", await sized(286, 88).png({ palette: true, colours: 128, effort: 10 }).toFile("public/redesign/logo-286.png"));
