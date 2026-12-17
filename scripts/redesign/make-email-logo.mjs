// The logo that travels inside each email, so it shows at once instead of being fetched from the site.
//   node scripts/redesign/make-email-logo.mjs
// Reads public/logo.png, makes a small copy on a white ground (so it stays readable when a mail
// program turns the email dark), and writes it as text into src/emails/logo.ts.
import { writeFileSync } from "node:fs";
import sharp from "sharp";

const WIDTH = 234; // shown at 117 x 36, stored at twice that for sharp screens
const HEIGHT = 72;
const png = await sharp("public/logo.png")
  .resize(WIDTH, HEIGHT, { fit: "contain", background: "#ffffff" })
  .flatten({ background: "#ffffff" })
  .png({ palette: true, colours: 64, compressionLevel: 9, effort: 10 })
  .toBuffer();
writeFileSync(
  "src/emails/logo.ts",
  `// Made by scripts/redesign/make-email-logo.mjs from public/logo.png. Do not edit by hand.
export const LOGO_CID = "noralix-logo";
export const LOGO_FILENAME = "noralix-labs.png";
export const LOGO_WIDTH = ${WIDTH / 2};
export const LOGO_HEIGHT = ${HEIGHT / 2};
/** PNG, ${WIDTH} x ${HEIGHT}, ${png.length} bytes, as base64. */
export const LOGO_PNG_BASE64 =
  "${png.toString("base64")}";
`,
);
writeFileSync(process.env.TMP ? `${process.env.TMP}/email-logo.png` : "email-logo.png", png);
console.log(`src/emails/logo.ts: ${png.length} bytes`);
