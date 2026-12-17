// Writes src/content/countries.ts. Needs libphonenumber-js, which is not a project dependency:
// install it in a scratch folder (npm install libphonenumber-js), copy this file there, then run
//   node make-countries.mjs <path to src/content/countries.ts>

import { writeFileSync } from "node:fs";
import { getCountries, getCountryCallingCode } from "libphonenumber-js";
import pkg from "libphonenumber-js/package.json" with { type: "json" };
const names = new Intl.DisplayNames(["en"], { type: "region" });
const FIRST = ["IN", "AE", "SA"];
// Territories without a commonly used English name in Intl fall back to the code; drop those.
const all = getCountries()
  .map((code) => ({ code, name: names.of(code), dial: getCountryCallingCode(code) }))
  .filter((c) => c.name && c.name !== c.code)
  .sort((a, b) => a.name.localeCompare(b.name, "en"));
const first = FIRST.map((code) => all.find((c) => c.code === code));
const rest = all.filter((c) => !FIRST.includes(c.code));
const rows = [...first, ...rest].map((c) => `  ["${c.code}", ${JSON.stringify(c.name)}, "${c.dial}"],`).join("\n");
const out = `/*
 * Countries for the quote form: ISO 3166-1 code, English name, international dialling code.
 * India, the United Arab Emirates and Saudi Arabia come first; the rest are in alphabetical order.
 *
 * Generated on 17 December 2026 from libphonenumber-js ${pkg.version} (MIT licence; dialling codes)
 * and the Unicode CLDR English region names that ship with Node.js (Unicode licence).
 * Do not edit by hand: run scripts/redesign/make-countries.mjs again.
 */

export type Country = { code: string; name: string; dial: string };

const ROWS: [string, string, string][] = [
${rows}
];

export const countries: Country[] = ROWS.map(([code, name, dial]) => ({ code, name, dial }));

const byCode = new Map(countries.map((country) => [country.code, country]));

export function getCountry(code: string) {
  return byCode.get(code);
}
`;
writeFileSync(process.argv[2], out);
console.log(all.length, "countries;", first.map((c) => c.name + " +" + c.dial).join(", "));
