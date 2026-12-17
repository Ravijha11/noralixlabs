import { randomInt } from "node:crypto";

/* Letters and digits that cannot be mistaken for one another when read aloud or typed (no 0/O, 1/I/L). */
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/**
 * The number an enquiry carries in both emails, for example "NLX-261217-K7QF":
 * the date it was received (India time, year-month-day) and four random characters.
 * It also makes each email subject unique, so mail programs do not fold enquiries into one conversation.
 */
export function newReference(createdAt: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", year: "2-digit", month: "2-digit", day: "2-digit" }).formatToParts(createdAt);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "00";
  let code = "";
  for (let index = 0; index < 4; index += 1) code += ALPHABET[randomInt(ALPHABET.length)];
  return `NLX-${part("year")}${part("month")}${part("day")}-${code}`;
}
