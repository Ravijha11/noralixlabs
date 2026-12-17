/*
 * The address of a picture in public/redesign.
 * next.config.mjs fingerprints the folder at build time. With the fingerprint in the address, the server
 * tells browsers to keep the file for a year, and a changed picture gets a new address on the next build.
 */
const VERSION = process.env.NEXT_PUBLIC_PHOTO_VERSION;

export const photoUrl = (file: string) => `/redesign/${file}${VERSION ? `?v=${VERSION}` : ""}`;
