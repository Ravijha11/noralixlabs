/** Turns heading text into the id used for links inside a page. */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** A guide heading as shown to readers: the writer's "CTA:" label is dropped. */
export function headingText(text: string): string {
  return text.replace(/^CTA:\s*/, "").trim();
}
